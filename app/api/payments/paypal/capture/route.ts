import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { capturePayPalOrder, paypalProvider } from "@/lib/payments/paypal";

export async function POST(request: Request) {
  try {
    if (!paypalProvider.isConfigured()) {
      return NextResponse.json({ error: "PayPal is not configured." }, { status: 503 });
    }

    const body = await request.json().catch(() => null);
    const orderId = typeof body?.orderId === "string" ? body.orderId.trim() : "";
    const paypalOrderId = typeof body?.paypalOrderId === "string" ? body.paypalOrderId.trim() : "";

    if (!orderId || !paypalOrderId) {
      return NextResponse.json({ error: "Missing orderId or paypalOrderId." }, { status: 400 });
    }

    const supabase = await createClient();
    const { data: orderData, error: orderErr } = await supabase.rpc("get_order_for_payment", {
      p_order_id: orderId,
    });

    if (orderErr || !orderData) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }

    if (orderData.payment_status === "paid") {
      return NextResponse.json({
        order: {
          order_id: orderData.order_id,
          order_number: orderData.order_number,
          status: orderData.status,
          payment_status: "paid",
          payment_provider: "paypal",
          total_eur: Number(orderData.total_eur),
        },
      });
    }

    const capture = await capturePayPalOrder({
      paypalOrderId,
      expectedTotalEur: Number(orderData.total_eur),
    });

    if (!capture.verified) {
      await supabase.rpc("record_order_payment", {
        p_order_id: orderId,
        p_payment_provider: "paypal",
        p_payment_status: "failed",
        p_payment_reference: capture.captureId,
      });

      return NextResponse.json(
        { error: capture.reason || "PayPal payment could not be verified." },
        { status: 400 },
      );
    }

    const { data: updated, error: updateErr } = await supabase.rpc("record_order_payment", {
      p_order_id: orderId,
      p_payment_provider: "paypal",
      p_payment_status: "paid",
      p_payment_reference: capture.captureId,
    });

    if (updateErr) {
      return NextResponse.json(
        { error: "Payment captured, but order status update failed. Please contact support with your PayPal reference." },
        { status: 500 },
      );
    }

    return NextResponse.json({ order: updated });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unable to capture PayPal payment.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
