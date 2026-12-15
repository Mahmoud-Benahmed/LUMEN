import type { PaymentProvider, PublicPaymentMethod } from "./types";

export const redotpayProvider: PaymentProvider = {
  id: "redotpay",
  isConfigured: () => false,
  getPublicInfo(): PublicPaymentMethod {
    return {
      id: "redotpay",
      label: "RedotPay",
      description: "Card & digital wallet checkout.",
      enabled: false,
      comingSoon: true,
      badge: "Coming soon",
    };
  },
};
