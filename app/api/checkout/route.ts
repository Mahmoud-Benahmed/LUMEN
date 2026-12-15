import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getProductsByIds } from "@/lib/catalog";
import { sanitizeCheckoutInput, sanitizeText, validateCheckoutInput } from "@/lib/checkout-validation";
import { validateUsdtTransactionHash } from "@/lib/payments/crypto-usdt";
import { getPaymentProvider } from "@/lib/payments/registry";
import type { PaymentMethodId } from "@/lib/payments/types";

type RequestItem = {
  product_id: string;
  quantity: number;
  expected_price_eur?: number;
};

const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_MAX_REQUESTS = 5;
const rateBuckets = new Map<string, number[]>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const recent = (rateBuckets.get(ip) ?? []).filter((ts) => now - ts < RATE_WINDOW_MS);
  if (recent.length >= RATE_MAX_REQUESTS) {
    rateBuckets.set(ip, recent);
    return true;
  }
  recent.push(now);
  rateBuckets.set(ip, recent);
  return false;
}

function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim() || "unknown";
  return request.headers.get("x-real-ip")?.trim() || "unknown";
}

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    if (isRateLimited(ip)) {
      return NextResponse.json(
        { error: "Too many order attempts. Please wait a few minutes and try again." },
        { status: 429 },
      );
    }

    const body = await request.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
    }

    const customer = sanitizeCheckoutInput(body.customer ?? {});
    if (customer.website && customer.website.length > 0) {
      return NextResponse.json({ error: "Unable to process order." }, { status: 400 });
    }

    const fieldErrors = validateCheckoutInput(customer);
    if (Object.keys(fieldErrors).length > 0) {
      return NextResponse.json(
        { error: "Please fix the highlighted checkout fields.", fieldErrors },
        { status: 400 },
      );
    }

    const paymentMethod = (typeof body.paymentMethod === "string" ? body.paymentMethod : "cod") as PaymentMethodId;
    const provider = getPaymentProvider(paymentMethod);
    if (!provider || !provider.isConfigured()) {
      return NextResponse.json(
        { error: "The selected payment method is not available." },
        { status: 400 },
      );
    }

    const txHash = sanitizeText(body.txHash, 180);
    if (paymentMethod === "crypto_usdt" && !validateUsdtTransactionHash(txHash)) {
      return NextResponse.json(
        { error: "Please enter a valid USDT transaction hash." },
        { status: 400 },
      );
    }

    const rawItems: unknown[] = Array.isArray(body.items) ? body.items : [];
    const merged = new Map<string, { quantity: number; expectedPrice?: number }>();

    for (const raw of rawItems) {
      if (!raw || typeof raw !== "object") continue;
      const item = raw as Partial<RequestItem>;
      const productId = typeof item.product_id === "string" ? item.product_id.trim() : "";
      const qty = Math.floor(Number(item.quantity));
      if (!productId || !Number.isFinite(qty) || qty <= 0) continue;

      const existing = merged.get(productId);
      const nextQty = (existing?.quantity ?? 0) + qty;
      const expectedPrice =
        typeof item.expected_price_eur === "number" && Number.isFinite(item.expected_price_eur)
          ? item.expected_price_eur
          : existing?.expectedPrice;
      merged.set(productId, { quantity: nextQty, expectedPrice });
    }

    if (merged.size === 0 || merged.size > 25) {
      return NextResponse.json(
        { error: "Your cart must contain between 1 and 25 distinct products." },
        { status: 400 },
      );
    }

    const totalQty = Array.from(merged.values()).reduce((sum, entry) => sum + entry.quantity, 0);
    if (totalQty <= 0 || totalQty > 50) {
      return NextResponse.json(
        { error: "Total order quantity must be between 1 and 50 items." },
        { status: 400 },
      );
    }

    for (const entry of merged.values()) {
      if (entry.quantity > 20) {
        return NextResponse.json(
          { error: "Maximum 20 units per product in a single order." },
          { status: 400 },
        );
      }
    }

    if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
      return NextResponse.json(
        { error: "Supabase is not configured. Please check your environment settings." },
        { status: 503 },
      );
    }

    const productIds = Array.from(merged.keys());
    const freshProducts = await getProductsByIds(productIds);
    const freshById = new Map(freshProducts.map((p) => [p.id, p]));

    const changeReasons: string[] = [];
    for (const [productId, requested] of merged.entries()) {
      const fresh = freshById.get(productId);
      if (!fresh) {
        changeReasons.push("One or more items in your cart are no longer available.");
        break;
      }
      if (fresh.stock < requested.quantity) {
        changeReasons.push(
          fresh.stock <= 0
            ? `"${fresh.name}" is now out of stock.`
            : `Only ${fresh.stock} left in stock for "${fresh.name}".`,
        );
      } else if (requested.expectedPrice !== undefined && fresh.price_eur !== requested.expectedPrice) {
        changeReasons.push(`The price of "${fresh.name}" changed to €${fresh.price_eur}.`);
      }
    }

    if (changeReasons.length > 0) {
      return NextResponse.json(
        {
          code: "CATALOG_CHANGED",
          error: `${changeReasons.join(" ")} Your cart has been updated — please review before placing your order.`,
          products: freshProducts,
        },
        { status: 409 },
      );
    }

    const supabase = await createClient();
    const rpcItems = productIds.map((id) => ({
      product_id: id,
      quantity: merged.get(id)!.quantity,
    }));

    const { data, error } = await supabase.rpc("create_order", {
      p_customer_name: customer.fullName,
      p_phone: customer.phone,
      p_email: customer.email,
      p_address: customer.address,
      p_city: customer.city,
      p_postal_code: customer.postalCode,
      p_note: customer.note || null,
      p_items: rpcItems,
    });

    if (error) {
      if (error.code === "P0002" || error.code === "P0003") {
        const latestProducts = await getProductsByIds(productIds).catch(() => []);
        return NextResponse.json(
          {
            code: "CATALOG_CHANGED",
            error: error.message || "Stock changed while placing your order. Please review your cart.",
            products: latestProducts,
          },
          { status: 409 },
        );
      }
      if (error.code === "P0001") {
        return NextResponse.json({ error: error.message }, { status: 400 });
      }
      return NextResponse.json(
        { error: "Unable to place your order right now. Please try again." },
        { status: 500 },
      );
    }

    const paymentStatus = paymentMethod === "crypto_usdt" ? "awaiting_verification" : "unpaid";
    const { data: paymentUpdated } = await supabase.rpc("record_order_payment", {
      p_order_id: data.order_id,
      p_payment_provider: paymentMethod,
      p_payment_status: paymentStatus,
      p_payment_reference: paymentMethod === "crypto_usdt" ? txHash : null,
    });

    return NextResponse.json(
      {
        order: {
          ...data,
          payment_method: paymentMethod,
          payment_provider: paymentMethod,
          payment_status: paymentUpdated?.payment_status ?? paymentStatus,
          payment_reference: paymentMethod === "crypto_usdt" ? txHash : null,
        },
      },
      { status: 201 },
    );
  } catch {
    return NextResponse.json(
      { error: "Network or server error while placing your order." },
      { status: 500 },
    );
  }
}
