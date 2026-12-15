import { NextResponse } from "next/server";
import { getAvailablePaymentMethods } from "@/lib/payments/registry";

export async function GET() {
  return NextResponse.json({ methods: getAvailablePaymentMethods() });
}
