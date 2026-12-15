import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getGooglePayAdapter, googlePayProvider } from "@/lib/payments/google-pay";

export async function POST(request: Request) {
  try {
    if (!googlePayProvider.isConfigured()) {
      return NextResponse.json({ error: "Google Pay is not configured." }, { status: 503 });
    }

    const body = await request.json().catch(() => null);
    const orderId = typeof body?.orderId === "string" ? body.orderId.trim() : "";
    const paymentToken = typeof body?.paymentToken === "string" ? body.paymentToken.trim() : "";

    if (!orderId || !paymentToken) {
      return NextResponse.json({ error: "Missing orderId or paymentToken." }, { status: 400 });
    }

    const supabase = await createClient();
    const { data: orderData, error: orderErr } = await supabase.rpc("get_order_for_payment", {
      p_order_id: orderId,
    });

    if (orderErr || !orderData) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }

    const adapter = getGooglePayAdapter();
    const result = await adapter.chargeToken({
      orderId: orderData.order_id,
      orderNumber: orderData.order_number,
      amountEur: Number(orderData.total_eur),
      paymentToken,
    });

    if (!result.verified) {
      await supabase.rpc("record_order_payment", {
        p_order_id: orderId,
        p_payment_provider: "google_pay",
        p_payment_status: "failed",
        p_payment_reference: result.reference || null,
      });
      return NextResponse.json({ error: result.error || "Google Pay charge failed." }, { status: 400 });
    }

    const { data: updated, error: updateErr } = await supabase.rpc("record_order_payment", {
      p_order_id: orderId,
      p_payment_provider: "google_pay",
      p_payment_status: "paid",
      p_payment_reference: result.reference,
    });

    if (updateErr) {
      return NextResponse.json({ error: "Payment verified, but order update failed." }, { status: 500 });
    }

    return NextResponse.json({ order: updated });
  } catch {
    return NextResponse.json({ error: "Unable to process Google Pay payment." }, { status: 500 });
  }
}
