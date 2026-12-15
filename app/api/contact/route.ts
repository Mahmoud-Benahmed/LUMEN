import { NextResponse } from "next/server";
import { sanitizeContactInput, validateContactInput } from "@/lib/contact";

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
        { error: "Too many messages sent. Please wait a few minutes and try again." },
        { status: 429 },
      );
    }

    const body = await request.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
    }

    const values = sanitizeContactInput(body);
    if (values.website && values.website.length > 0) {
      return NextResponse.json({ error: "Unable to process submission." }, { status: 400 });
    }

    const fieldErrors = validateContactInput(values);
    if (Object.keys(fieldErrors).length > 0) {
      return NextResponse.json(
        { error: "Please fix the highlighted fields.", fieldErrors },
        { status: 400 },
      );
    }

    const resendApiKey = process.env.RESEND_API_KEY;
    const toEmail = process.env.CONTACT_TO_EMAIL;
    const fromEmail = process.env.CONTACT_FROM_EMAIL || "LUMEN <onboarding@resend.dev>";

    if (!resendApiKey || !toEmail) {
      return NextResponse.json(
        {
          configured: false,
          error:
            "Contact email delivery is not configured on the server yet. Add RESEND_API_KEY and CONTACT_TO_EMAIL to .env.local to enable form delivery.",
        },
        { status: 503 },
      );
    }

    const textBody = [
      `Name: ${values.fullName}`,
      `Email: ${values.email}`,
      `Subject: ${values.subject}`,
      values.orderNumber ? `Order Number: ${values.orderNumber}` : null,
      "",
      values.message,
    ]
      .filter((line): line is string => line !== null)
      .join("\n");

    const resendResponse = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${resendApiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [toEmail],
        reply_to: values.email,
        subject: `[LUMEN Contact] ${values.subject}${values.orderNumber ? ` (${values.orderNumber})` : ""}`,
        text: textBody,
      }),
    });

    if (!resendResponse.ok) {
      return NextResponse.json(
        { error: "Unable to send your message right now. Please try again shortly." },
        { status: 502 },
      );
    }

    return NextResponse.json({ sent: true });
  } catch {
    return NextResponse.json(
      { error: "Network or server error while sending your message." },
      { status: 500 },
    );
  }
}
