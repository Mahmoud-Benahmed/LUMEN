import { convertEurToPaymentCurrency, getConfiguredCurrency, type PaymentProvider, type PublicPaymentMethod } from "./types";

function getPayPalBaseUrl(): string {
  return process.env.PAYPAL_ENV === "live"
    ? "https://api-m.paypal.com"
    : "https://api-m.sandbox.paypal.com";
}

async function getPayPalAccessToken(): Promise<string> {
  const clientId = process.env.NEXT_PUBLIC_PAYPAL_CLIENT_ID;
  const clientSecret = process.env.PAYPAL_CLIENT_SECRET;
  if (!clientId || !clientSecret) {
    throw new Error("PayPal is not configured.");
  }

  const credentials = Buffer.from(`${clientId}:${clientSecret}`).toString("base64");
  const response = await fetch(`${getPayPalBaseUrl()}/v1/oauth2/token`, {
    method: "POST",
    headers: {
      Authorization: `Basic ${credentials}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: "grant_type=client_credentials",
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error("Unable to authenticate with PayPal.");
  }

  const data = (await response.json()) as { access_token?: string };
  if (!data.access_token) {
    throw new Error("Missing PayPal access token.");
  }
  return data.access_token;
}

export async function createPayPalOrder(params: {
  orderId: string;
  orderNumber: string;
  totalEur: number;
}): Promise<{ paypalOrderId: string; currency: string; amount: string }> {
  const accessToken = await getPayPalAccessToken();
  const { currency, amount } = convertEurToPaymentCurrency(params.totalEur);

  const response = await fetch(`${getPayPalBaseUrl()}/v2/checkout/orders`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      intent: "CAPTURE",
      purchase_units: [
        {
          reference_id: params.orderNumber,
          custom_id: params.orderId,
          description: `LUMEN Order ${params.orderNumber}`,
          amount: {
            currency_code: currency,
            value: amount,
          },
        },
      ],
    }),
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error("Failed to create PayPal order.");
  }

  const data = (await response.json()) as { id?: string };
  if (!data.id) {
    throw new Error("PayPal did not return an order ID.");
  }

  return { paypalOrderId: data.id, currency, amount };
}

export async function capturePayPalOrder(params: {
  paypalOrderId: string;
  expectedTotalEur: number;
}): Promise<{
  verified: boolean;
  captureId: string;
  currency: string;
  amount: string;
  reason?: string;
}> {
  const accessToken = await getPayPalAccessToken();
  const expected = convertEurToPaymentCurrency(params.expectedTotalEur);

  const response = await fetch(
    `${getPayPalBaseUrl()}/v2/checkout/orders/${encodeURIComponent(params.paypalOrderId)}/capture`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      cache: "no-store",
    },
  );

  if (!response.ok) {
    return {
      verified: false,
      captureId: params.paypalOrderId,
      currency: expected.currency,
      amount: "0.00",
      reason: "PayPal capture request failed.",
    };
  }

  const data = (await response.json()) as {
    status?: string;
    purchase_units?: Array<{
      payments?: {
        captures?: Array<{
          id?: string;
          status?: string;
          amount?: { currency_code?: string; value?: string };
        }>;
      };
    }>;
  };

  const capture = data.purchase_units?.[0]?.payments?.captures?.[0];
  const captureStatus = capture?.status || data.status;
  const capturedCurrency = capture?.amount?.currency_code || "";
  const capturedValue = Number(capture?.amount?.value ?? "0");
  const captureId = capture?.id || params.paypalOrderId;

  const amountMatches = Math.abs(capturedValue - expected.numericAmount) < 0.01;
  const currencyMatches = capturedCurrency.toUpperCase() === expected.currency;
  const isCompleted = data.status === "COMPLETED" && captureStatus === "COMPLETED";

  if (!isCompleted || !amountMatches || !currencyMatches) {
    return {
      verified: false,
      captureId,
      currency: capturedCurrency,
      amount: capture?.amount?.value || "0.00",
      reason: "PayPal payment amount, currency, or completion status did not match the order.",
    };
  }

  return {
    verified: true,
    captureId,
    currency: capturedCurrency,
    amount: capture?.amount?.value || expected.amount,
  };
}

export const paypalProvider: PaymentProvider = {
  id: "paypal",
  isConfigured() {
    return Boolean(process.env.NEXT_PUBLIC_PAYPAL_CLIENT_ID && process.env.PAYPAL_CLIENT_SECRET);
  },
  getPublicInfo(): PublicPaymentMethod {
    return {
      id: "paypal",
      label: "PayPal",
      description: `Pay securely with PayPal (${getConfiguredCurrency()}).`,
      enabled: this.isConfigured(),
      config: {
        paypalClientId: process.env.NEXT_PUBLIC_PAYPAL_CLIENT_ID,
        currency: getConfiguredCurrency(),
      },
    };
  },
};
