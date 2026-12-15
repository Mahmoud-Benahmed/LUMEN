import type { PaymentProvider, PublicPaymentMethod } from "./types";

export function validateUsdtTransactionHash(hash: string): boolean {
  const trimmed = hash.trim();
  // Supports TRC20 (64 hex chars), ERC20/BEP20/Polygon (0x + 64 hex chars), or general alphanumeric tx hashes
  return /^(0x)?[A-Fa-f0-9]{64}$/.test(trimmed) || /^[A-Za-z0-9_-]{24,128}$/.test(trimmed);
}

export const cryptoUsdtProvider: PaymentProvider = {
  id: "crypto_usdt",
  isConfigured() {
    return Boolean(process.env.NEXT_PUBLIC_USDT_WALLET_ADDRESS && process.env.NEXT_PUBLIC_USDT_NETWORK);
  },
  getPublicInfo(): PublicPaymentMethod {
    return {
      id: "crypto_usdt",
      label: "Crypto (USDT)",
      description: "Send USDT manually and submit your transaction hash for verification.",
      enabled: this.isConfigured(),
      badge: "Manual verification",
      config: {
        usdtWalletAddress: process.env.NEXT_PUBLIC_USDT_WALLET_ADDRESS,
        usdtNetwork: process.env.NEXT_PUBLIC_USDT_NETWORK,
      },
    };
  },
};
