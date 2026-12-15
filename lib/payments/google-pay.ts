import type { PaymentProvider, PublicPaymentMethod } from "./types";

export interface GooglePayProcessorAdapter {
  readonly processorName: string;
  chargeToken(params: {
    orderId: string;
    orderNumber: string;
    amountEur: number;
    paymentToken: string;
  }): Promise<{
    verified: boolean;
    reference: string;
    error?: string;
  }>;
}

const unconfiguredAdapter: GooglePayProcessorAdapter = {
  processorName: process.env.GOOGLE_PAY_PROCESSOR || "none",
  async chargeToken() {
    return {
      verified: false,
      reference: "",
      error: "No Google Pay processor adapter is implemented for the configured gateway yet.",
    };
  },
};

export function getGooglePayAdapter(): GooglePayProcessorAdapter {
  // Future adapters (Stripe, Konnect, Paymee, ClicToPay) can be selected here via GOOGLE_PAY_PROCESSOR.
  return unconfiguredAdapter;
}

export const googlePayProvider: PaymentProvider = {
  id: "google_pay",
  isConfigured() {
    return Boolean(
      process.env.NEXT_PUBLIC_GOOGLE_PAY_MERCHANT_ID &&
        process.env.GOOGLE_PAY_PROCESSOR &&
        process.env.GOOGLE_PAY_PROCESSOR_SECRET,
    );
  },
  getPublicInfo(): PublicPaymentMethod {
    return {
      id: "google_pay",
      label: "Google Pay",
      description: "Pay with Google Pay via configured processor.",
      enabled: this.isConfigured(),
      config: {
        googlePayMerchantId: process.env.NEXT_PUBLIC_GOOGLE_PAY_MERCHANT_ID,
        googlePayEnvironment: process.env.NEXT_PUBLIC_GOOGLE_PAY_ENV === "PRODUCTION" ? "PRODUCTION" : "TEST",
        googlePayProcessor: process.env.GOOGLE_PAY_PROCESSOR,
      },
    };
  },
};
