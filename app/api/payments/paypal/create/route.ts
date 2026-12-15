import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createPayPalOrder, paypalProvider } from "@/lib/payments/paypal";

export async function POST(request: Request) {
  try {
    if (!paypalProvider.isConfigured()) {
      return NextResponse.json({ error: "PayPal is not configured." }, { status: 503 });
    }

    const body = await request.json().catch(() => null);
    const orderId = typeof body?.orderId === "string" ? body.orderId.trim() : "";
    if (!orderId) {
      return NextResponse.json({ error: "Missing orderId." }, { status: 400 });
    }

    const supabase = await createClient();
    const { data: orderData, error } = await supabase.rpc("get_order_for_payment", {
      p_order_id: orderId,
    });

    if (error || !orderData) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }

    if (orderData.payment_status === "paid") {
      return NextResponse.json({ error: "This order has already been paid." }, { status: 409 });
    }

    const result = await createPayPalOrder({
      orderId: orderData.order_id,
      orderNumber: orderData.order_number,
      totalEur: Number(orderData.total_eur),
    });

    return NextResponse.json(result);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unable to start PayPal checkout.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
