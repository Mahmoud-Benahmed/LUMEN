import { codProvider } from "./cod";
import { paypalProvider } from "./paypal";
import { googlePayProvider } from "./google-pay";
import { cryptoUsdtProvider } from "./crypto-usdt";
import { redotpayProvider } from "./redotpay";
import type { PaymentMethodId, PaymentProvider, PublicPaymentMethod } from "./types";

const providers: PaymentProvider[] = [
  codProvider,
  paypalProvider,
  googlePayProvider,
  cryptoUsdtProvider,
  redotpayProvider,
];

export function getPaymentProvider(id: PaymentMethodId): PaymentProvider | null {
  return providers.find((provider) => provider.id === id) ?? null;
}

export function getAvailablePaymentMethods(): PublicPaymentMethod[] {
  return providers
    .filter((provider) => provider.id === "cod" || provider.id === "redotpay" || provider.isConfigured())
    .map((provider) => provider.getPublicInfo());
}
