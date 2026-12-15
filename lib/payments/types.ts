export type PaymentMethodId = "cod" | "paypal" | "google_pay" | "crypto_usdt" | "redotpay";

export type PaymentStatus = "unpaid" | "awaiting_verification" | "paid" | "failed" | "refunded";

export type PaymentCurrency = "EUR" | "USD";

export type PublicPaymentMethod = {
  id: PaymentMethodId;
  label: string;
  description: string;
  enabled: boolean;
  comingSoon?: boolean;
  badge?: string;
  config?: {
    paypalClientId?: string;
    currency?: PaymentCurrency;
    googlePayMerchantId?: string;
    googlePayEnvironment?: "TEST" | "PRODUCTION";
    googlePayProcessor?: string;
    usdtWalletAddress?: string;
    usdtNetwork?: string;
  };
};

export interface PaymentProvider {
  readonly id: PaymentMethodId;
  isConfigured(): boolean;
  getPublicInfo(): PublicPaymentMethod;
}

export function getConfiguredCurrency(): PaymentCurrency {
  const raw = (process.env.PAYMENT_CURRENCY || process.env.NEXT_PUBLIC_PAYMENT_CURRENCY || "EUR").toUpperCase();
  return raw === "USD" ? "USD" : "EUR";
}

export function convertEurToPaymentCurrency(amountEur: number): {
  currency: PaymentCurrency;
  amount: string;
  numericAmount: number;
} {
  const currency = getConfiguredCurrency();
  if (currency === "USD") {
    const rate = Number(process.env.PAYMENT_EUR_TO_USD_RATE || "1.08");
    const safeRate = Number.isFinite(rate) && rate > 0 ? rate : 1.08;
    const converted = Math.round(amountEur * safeRate * 100) / 100;
    return { currency: "USD", amount: converted.toFixed(2), numericAmount: converted };
  }
  const exact = Math.round(amountEur * 100) / 100;
  return { currency: "EUR", amount: exact.toFixed(2), numericAmount: exact };
}
