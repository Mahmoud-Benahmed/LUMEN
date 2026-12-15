"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import PayPalCheckoutButton from "@/components/PayPalCheckoutButton";
import { useCart } from "@/components/StoreProvider";
import type { CatalogProduct } from "@/lib/catalog";
import {
  sanitizeCheckoutInput,
  validateCheckoutInput,
  type CheckoutFieldErrors,
  type CheckoutFormValues,
} from "@/lib/checkout-validation";
import { formatPrice } from "@/lib/format";
import { validateUsdtTransactionHash } from "@/lib/payments/crypto-usdt";
import type { PaymentMethodId, PublicPaymentMethod } from "@/lib/payments/types";

type OrderRecord = {
  order_id: string;
  order_number: string;
  subtotal_eur: number;
  total_eur: number;
  payment_method: PaymentMethodId;
  payment_provider: string;
  payment_status: string;
  payment_reference?: string | null;
  items: {
    product_id: string;
    product_name: string;
    unit_price_eur: number;
    quantity: number;
    line_total_eur: number;
  }[];
};

const defaultMethods: PublicPaymentMethod[] = [
  {
    id: "cod",
    label: "Cash on Delivery",
    description: "Pay in EUR when your order is delivered.",
    enabled: true,
    badge: "Default",
  },
  {
    id: "redotpay",
    label: "RedotPay",
    description: "Card & digital wallet checkout.",
    enabled: false,
    comingSoon: true,
    badge: "Coming soon",
  },
];

const initialValues: CheckoutFormValues = {
  fullName: "",
  phone: "",
  email: "",
  address: "",
  city: "",
  postalCode: "",
  note: "",
  website: "",
};

const paymentStatusLabel: Record<string, string> = {
  unpaid: "Unpaid (Cash on Delivery)",
  awaiting_verification: "Awaiting verification",
  paid: "Paid",
  failed: "Payment failed",
  refunded: "Refunded",
};

export default function CheckoutPage() {
  const { items, hydrated, subtotalEur, clearCart, syncCartProducts } = useCart();
  const [values, setValues] = useState<CheckoutFormValues>(initialValues);
  const [fieldErrors, setFieldErrors] = useState<CheckoutFieldErrors>({});
  const [methods, setMethods] = useState<PublicPaymentMethod[]>(defaultMethods);
  const [selectedMethod, setSelectedMethod] = useState<PaymentMethodId>("cod");
  const [txHash, setTxHash] = useState("");
  const [txHashError, setTxHashError] = useState<string | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);
  const [paymentNotice, setPaymentNotice] = useState<string | null>(null);
  const [syncMessages, setSyncMessages] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [pendingPayPalOrder, setPendingPayPalOrder] = useState<OrderRecord | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<OrderRecord | null>(null);

  useEffect(() => {
    fetch("/api/payments/methods")
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { methods?: PublicPaymentMethod[] } | null) => {
        if (data?.methods && data.methods.length > 0) {
          setMethods(data.methods);
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!hydrated || items.length === 0 || confirmedOrder) return;
    const ids = items.map((item) => item.product.id);
    let cancelled = false;

    fetch("/api/products/refresh", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ids }),
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { products?: CatalogProduct[] } | null) => {
        if (cancelled || !data?.products) return;
        const result = syncCartProducts(data.products);
        if (result.changed) setSyncMessages(result.messages);
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hydrated]);

  const activeMethodObj = methods.find((m) => m.id === selectedMethod);

  const updateField = (field: keyof CheckoutFormValues, value: string) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    if (fieldErrors[field]) {
      setFieldErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setServerError(null);
    setPaymentNotice(null);
    setSyncMessages([]);
    setTxHashError(null);

    const sanitized = sanitizeCheckoutInput(values);
    const errors = validateCheckoutInput(sanitized);
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    if (selectedMethod === "crypto_usdt" && !validateUsdtTransactionHash(txHash)) {
      setTxHashError("Please enter a valid USDT transaction hash.");
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer: sanitized,
          paymentMethod: selectedMethod,
          txHash: selectedMethod === "crypto_usdt" ? txHash.trim() : undefined,
          items: items.map((item) => ({
            product_id: item.product.id,
            quantity: item.quantity,
            expected_price_eur: item.product.price_eur,
          })),
        }),
      });

      const data = await response.json().catch(() => null);

      if (response.status === 409 && data?.code === "CATALOG_CHANGED") {
        if (Array.isArray(data.products)) {
          const result = syncCartProducts(data.products as CatalogProduct[]);
          if (result.messages.length > 0) setSyncMessages(result.messages);
        }
        setServerError(data.error || "Some items changed price or stock. Please review your cart.");
        return;
      }

      if (!response.ok) {
        if (data?.fieldErrors) setFieldErrors(data.fieldErrors as CheckoutFieldErrors);
        setServerError(data?.error || "Unable to place your order. Please try again.");
        return;
      }

      const order = data?.order as OrderRecord | undefined;
      if (!order) {
        setServerError("Unexpected response from server.");
        return;
      }

      if (selectedMethod === "paypal") {
        setPendingPayPalOrder(order);
        return;
      }

      setConfirmedOrder(order);
      clearCart();
    } catch {
      setServerError("Network error while submitting your order. Please check your connection.");
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmedOrder) {
    return (
      <section className="mx-auto min-h-[75vh] max-w-3xl px-5 pb-20 pt-28 md:px-12 md:pb-28 md:pt-36">
        <p className="eyebrow">ORDER CONFIRMED</p>
        <h1 className="mt-3 font-display text-5xl font-extrabold uppercase leading-[0.9] tracking-[-0.05em] md:text-7xl">
          Thank you.
        </h1>
        <p className="mt-4 text-sm leading-6 text-mist md:text-base">
          Your order has been saved. Keep your order number for reference.
        </p>

        <div className="mt-8 rounded-[1.5rem] border border-white/15 bg-graphite/60 p-6">
          <div className="grid gap-4 border-b border-white/15 pb-4 sm:grid-cols-2">
            <div>
              <p className="text-[11px] uppercase tracking-[0.14em] text-mist">Order number</p>
              <p className="mt-1 font-display text-2xl font-bold">{confirmedOrder.order_number}</p>
            </div>
            <div className="sm:text-right">
              <p className="text-[11px] uppercase tracking-[0.14em] text-mist">Payment status</p>
              <p className="mt-1 text-sm font-semibold">
                {paymentStatusLabel[confirmedOrder.payment_status] ?? confirmedOrder.payment_status}
              </p>
            </div>
          </div>

          <ul className="divide-y divide-white/10 py-3 text-sm">
            {confirmedOrder.items.map((item) => (
              <li key={item.product_id} className="flex items-center justify-between gap-4 py-3">
                <span>
                  {item.product_name} × {item.quantity}
                </span>
                <span className="font-semibold">{formatPrice(item.line_total_eur)}</span>
              </li>
            ))}
          </ul>

          <div className="flex items-center justify-between border-t border-white/15 pt-4 text-base font-semibold">
            <span>Total (VAT included)</span>
            <span>{formatPrice(confirmedOrder.total_eur)}</span>
          </div>
        </div>

        <Link
          href="/women"
          className="mt-8 inline-flex rounded-full bg-white px-6 py-3 text-xs font-bold uppercase tracking-[0.12em] text-black transition hover:bg-white/85"
        >
          Continue shopping
        </Link>
      </section>
    );
  }

  return (
    <section className="mx-auto min-h-[75vh] max-w-[1440px] px-5 pb-20 pt-28 md:px-12 md:pb-28 md:pt-36 lg:px-20">
      <header className="border-b border-white/15 pb-8">
        <p className="eyebrow">SECURE CHECKOUT</p>
        <h1 className="mt-3 font-display text-5xl font-extrabold uppercase leading-[0.9] tracking-[-0.05em] md:text-7xl">
          Checkout
        </h1>
      </header>

      {!hydrated ? (
        <p className="mt-12 text-sm text-mist">Loading checkout...</p>
      ) : items.length === 0 ? (
        <div className="mt-12 flex min-h-64 flex-col items-center justify-center border-y border-white/15 text-center">
          <h2 className="font-display text-3xl font-bold uppercase tracking-tight">Your cart is empty</h2>
          <p className="mt-3 max-w-sm text-sm leading-6 text-mist">
            Add at least one piece to your cart before checking out.
          </p>
          <Link
            href="/women"
            className="mt-6 rounded-full bg-white px-6 py-3 text-xs font-bold uppercase tracking-[0.12em] text-black transition hover:bg-white/85"
          >
            Shop collection
          </Link>
        </div>
      ) : (
        <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_380px] lg:items-start">
          {pendingPayPalOrder && activeMethodObj?.config?.paypalClientId ? (
            <div className="space-y-6 rounded-[1.5rem] border border-white/15 bg-graphite/60 p-6">
              <div>
                <p className="eyebrow">ORDER {pendingPayPalOrder.order_number} · PENDING PAYMENT</p>
                <h2 className="mt-2 font-display text-3xl font-bold uppercase tracking-tight">
                  Complete PayPal Payment
                </h2>
                <p className="mt-2 text-sm text-mist">
                  Your order has been reserved. Complete payment with PayPal below to confirm it.
                </p>
              </div>

              {paymentNotice && (
                <div role="status" className="rounded-xl border border-white/25 bg-black/40 p-4 text-xs text-white">
                  {paymentNotice}
                </div>
              )}

              <PayPalCheckoutButton
                clientId={activeMethodObj.config.paypalClientId}
                currency={activeMethodObj.config.currency || "EUR"}
                orderId={pendingPayPalOrder.order_id}
                onPaid={(updated) => {
                  setConfirmedOrder({
                    ...pendingPayPalOrder,
                    payment_status: updated.payment_status,
                  });
                  setPendingPayPalOrder(null);
                  clearCart();
                }}
                onCancel={() => {
                  setPaymentNotice("PayPal checkout was cancelled. Your order is still pending — you can retry below.");
                }}
                onError={(message) => {
                  setPaymentNotice(message);
                }}
              />
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="space-y-6">
              {(serverError || syncMessages.length > 0) && (
                <div role="alert" className="rounded-2xl border border-red-400/50 bg-red-950/30 p-4 text-sm text-red-200">
                  {serverError && <p className="font-semibold">{serverError}</p>}
                  {syncMessages.map((msg) => (
                    <p key={msg} className="mt-1 text-xs">
                      {msg}
                    </p>
                  ))}
                </div>
              )}

              {/* Honeypot field to deter automated spam */}
              <div className="hidden" aria-hidden="true">
                <label htmlFor="website">Website</label>
                <input
                  id="website"
                  name="website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={values.website}
                  onChange={(e) => updateField("website", e.target.value)}
                />
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label htmlFor="fullName" className="block text-xs font-semibold uppercase tracking-[0.12em] text-white/80">
                    Full name *
                  </label>
                  <input
                    id="fullName"
                    name="fullName"
                    type="text"
                    required
                    autoComplete="name"
                    value={values.fullName}
                    onChange={(e) => updateField("fullName", e.target.value)}
                    aria-invalid={Boolean(fieldErrors.fullName)}
                    className="mt-2 min-h-11 w-full rounded-xl border border-white/20 bg-ink px-4 text-sm text-white placeholder:text-mist focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
                  />
                  {fieldErrors.fullName && <p className="mt-1.5 text-xs text-red-300">{fieldErrors.fullName}</p>}
                </div>

                <div>
                  <label htmlFor="phone" className="block text-xs font-semibold uppercase tracking-[0.12em] text-white/80">
                    Phone *
                  </label>
                  <input
                    id="phone"
                    name="phone"
                    type="tel"
                    required
                    autoComplete="tel"
                    value={values.phone}
                    onChange={(e) => updateField("phone", e.target.value)}
                    aria-invalid={Boolean(fieldErrors.phone)}
                    className="mt-2 min-h-11 w-full rounded-xl border border-white/20 bg-ink px-4 text-sm text-white placeholder:text-mist focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
                  />
                  {fieldErrors.phone && <p className="mt-1.5 text-xs text-red-300">{fieldErrors.phone}</p>}
                </div>

                <div>
                  <label htmlFor="email" className="block text-xs font-semibold uppercase tracking-[0.12em] text-white/80">
                    Email *
                  </label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    required
                    autoComplete="email"
                    value={values.email}
                    onChange={(e) => updateField("email", e.target.value)}
                    aria-invalid={Boolean(fieldErrors.email)}
                    className="mt-2 min-h-11 w-full rounded-xl border border-white/20 bg-ink px-4 text-sm text-white placeholder:text-mist focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
                  />
                  {fieldErrors.email && <p className="mt-1.5 text-xs text-red-300">{fieldErrors.email}</p>}
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="address" className="block text-xs font-semibold uppercase tracking-[0.12em] text-white/80">
                    Delivery address *
                  </label>
                  <input
                    id="address"
                    name="address"
                    type="text"
                    required
                    autoComplete="street-address"
                    value={values.address}
                    onChange={(e) => updateField("address", e.target.value)}
                    aria-invalid={Boolean(fieldErrors.address)}
                    className="mt-2 min-h-11 w-full rounded-xl border border-white/20 bg-ink px-4 text-sm text-white placeholder:text-mist focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
                  />
                  {fieldErrors.address && <p className="mt-1.5 text-xs text-red-300">{fieldErrors.address}</p>}
                </div>

                <div>
                  <label htmlFor="city" className="block text-xs font-semibold uppercase tracking-[0.12em] text-white/80">
                    City *
                  </label>
                  <input
                    id="city"
                    name="city"
                    type="text"
                    required
                    autoComplete="address-level2"
                    value={values.city}
                    onChange={(e) => updateField("city", e.target.value)}
                    aria-invalid={Boolean(fieldErrors.city)}
                    className="mt-2 min-h-11 w-full rounded-xl border border-white/20 bg-ink px-4 text-sm text-white placeholder:text-mist focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
                  />
                  {fieldErrors.city && <p className="mt-1.5 text-xs text-red-300">{fieldErrors.city}</p>}
                </div>

                <div>
                  <label htmlFor="postalCode" className="block text-xs font-semibold uppercase tracking-[0.12em] text-white/80">
                    Postal code *
                  </label>
                  <input
                    id="postalCode"
                    name="postalCode"
                    type="text"
                    required
                    autoComplete="postal-code"
                    value={values.postalCode}
                    onChange={(e) => updateField("postalCode", e.target.value)}
                    aria-invalid={Boolean(fieldErrors.postalCode)}
                    className="mt-2 min-h-11 w-full rounded-xl border border-white/20 bg-ink px-4 text-sm text-white placeholder:text-mist focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
                  />
                  {fieldErrors.postalCode && <p className="mt-1.5 text-xs text-red-300">{fieldErrors.postalCode}</p>}
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="note" className="block text-xs font-semibold uppercase tracking-[0.12em] text-white/80">
                    Delivery note (optional)
                  </label>
                  <textarea
                    id="note"
                    name="note"
                    rows={3}
                    maxLength={500}
                    value={values.note}
                    onChange={(e) => updateField("note", e.target.value)}
                    className="mt-2 w-full rounded-xl border border-white/20 bg-ink p-4 text-sm text-white placeholder:text-mist focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
                  />
                </div>
              </div>

              <fieldset className="space-y-3">
                <legend className="text-xs font-semibold uppercase tracking-[0.12em] text-white/80">
                  Payment method
                </legend>
                <div className="grid gap-3 sm:grid-cols-2">
                  {methods.map((method) => {
                    const checked = selectedMethod === method.id;
                    return (
                      <label
                        key={method.id}
                        className={`flex cursor-pointer flex-col justify-between gap-2 rounded-2xl border p-4 transition ${
                          !method.enabled
                            ? "cursor-not-allowed border-white/10 bg-graphite/30 opacity-50"
                            : checked
                              ? "border-white bg-white/10"
                              : "border-white/20 bg-graphite/50 hover:border-white/50"
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-2.5">
                            <input
                              type="radio"
                              name="paymentMethod"
                              value={method.id}
                              checked={checked}
                              disabled={!method.enabled}
                              onChange={() => {
                                setSelectedMethod(method.id);
                                setTxHashError(null);
                              }}
                              className="size-4 accent-white"
                            />
                            <span className="text-sm font-semibold text-white">{method.label}</span>
                          </div>
                          {method.badge && (
                            <span className="rounded-full border border-white/20 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-white/80">
                              {method.badge}
                            </span>
                          )}
                        </div>
                        <p className="text-xs leading-5 text-mist">{method.description}</p>
                      </label>
                    );
                  })}
                </div>
              </fieldset>

              {selectedMethod === "crypto_usdt" && activeMethodObj?.config?.usdtWalletAddress && (
                <div className="space-y-4 rounded-2xl border border-white/20 bg-graphite/60 p-5 text-sm">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.12em] text-white/80">
                      USDT Payment Instructions ({activeMethodObj.config.usdtNetwork})
                    </p>
                    <p className="mt-2 break-all rounded-xl border border-white/15 bg-ink px-3 py-2 font-mono text-xs text-white">
                      {activeMethodObj.config.usdtWalletAddress}
                    </p>
                    <p className="mt-2 text-xs text-mist">
                      Send {formatPrice(subtotalEur)} equivalent in USDT on {activeMethodObj.config.usdtNetwork}, then paste your transaction hash below.
                    </p>
                  </div>
                  <div>
                    <label htmlFor="txHash" className="block text-xs font-semibold uppercase tracking-[0.12em] text-white/80">
                      Transaction hash *
                    </label>
                    <input
                      id="txHash"
                      name="txHash"
                      type="text"
                      required
                      placeholder="Paste your transaction hash"
                      value={txHash}
                      onChange={(e) => {
                        setTxHash(e.target.value);
                        setTxHashError(null);
                      }}
                      className="mt-2 min-h-11 w-full rounded-xl border border-white/20 bg-ink px-4 font-mono text-xs text-white placeholder:text-mist focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
                    />
                    {txHashError && <p className="mt-1.5 text-xs text-red-300">{txHashError}</p>}
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="min-h-12 w-full rounded-full bg-white px-6 text-xs font-bold uppercase tracking-[0.14em] text-black transition hover:bg-white/85 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {submitting
                  ? "Creating order..."
                  : selectedMethod === "paypal"
                    ? `Continue to PayPal · ${formatPrice(subtotalEur)}`
                    : selectedMethod === "crypto_usdt"
                      ? `Submit USDT order · ${formatPrice(subtotalEur)}`
                      : `Place Cash on Delivery order · ${formatPrice(subtotalEur)}`}
              </button>
            </form>
          )}

          <aside className="sticky top-24 rounded-[1.5rem] border border-white/15 bg-graphite/60 p-6">
            <h2 className="font-display text-2xl font-bold uppercase tracking-tight">Your Items</h2>
            <ul className="mt-5 divide-y divide-white/10 text-sm">
              {items.map(({ product, quantity }) => (
                <li key={product.id} className="flex items-center justify-between gap-4 py-3">
                  <span className="min-w-0 truncate">
                    {product.name} × {quantity}
                  </span>
                  <span className="shrink-0 font-semibold">{formatPrice(product.price_eur * quantity)}</span>
                </li>
              ))}
            </ul>
            <div className="mt-4 flex items-center justify-between border-t border-white/15 pt-4 text-base font-semibold">
              <span>Total (VAT included)</span>
              <span>{formatPrice(subtotalEur)}</span>
            </div>
            <Link href="/cart" className="mt-4 inline-block text-xs text-mist underline underline-offset-4 hover:text-white">
              Edit cart
            </Link>
          </aside>
        </div>
      )}
    </section>
  );
}
