import { NextResponse } from "next/server";
import { getProductsByIds } from "@/lib/catalog";

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);
    const ids = Array.isArray(body?.ids)
      ? body.ids.filter((id: unknown): id is string => typeof id === "string" && id.length > 0).slice(0, 25)
      : [];

    if (ids.length === 0) {
      return NextResponse.json({ products: [] });
    }

    const products = await getProductsByIds(ids);
    return NextResponse.json({ products });
  } catch {
    return NextResponse.json({ error: "Unable to refresh cart items." }, { status: 500 });
  }
}
