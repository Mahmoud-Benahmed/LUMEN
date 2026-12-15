import type { PaymentProvider, PublicPaymentMethod } from "./types";

export const codProvider: PaymentProvider = {
  id: "cod",
  isConfigured: () => true,
  getPublicInfo(): PublicPaymentMethod {
    return {
      id: "cod",
      label: "Cash on Delivery",
      description: "Pay in EUR when your order is delivered.",
      enabled: true,
      badge: "Default",
    };
  },
};
