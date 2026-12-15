"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useCart } from "@/components/StoreProvider";
import type { CatalogProduct } from "@/lib/catalog";
import { formatPrice } from "@/lib/format";

export default function CartPage() {
  const { items, hydrated, itemCount, subtotalEur, updateQuantity, removeFromCart, syncCartProducts } = useCart();
  const [syncMessages, setSyncMessages] = useState<string[]>([]);

  useEffect(() => {
    if (!hydrated || items.length === 0) return;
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
      .catch(() => {
        // Keep cached cart when offline
      });

    return () => {
      cancelled = true;
    };
    // Run once after initial hydration
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hydrated]);

  return (
    <section className="mx-auto min-h-[75vh] max-w-[1440px] px-5 pb-20 pt-28 md:px-12 md:pb-28 md:pt-36 lg:px-20">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-white/15 pb-8">
        <div>
          <p className="eyebrow">YOUR SELECTION</p>
          <h1 className="mt-3 font-display text-5xl font-extrabold uppercase leading-[0.9] tracking-[-0.05em] md:text-7xl">
            Cart
          </h1>
        </div>
        <p className="text-xs uppercase tracking-[0.14em] text-mist">
          {hydrated ? `${itemCount} ${itemCount === 1 ? "piece" : "pieces"}` : "Loading..."}
        </p>
      </header>

      {syncMessages.length > 0 && (
        <div role="status" className="mt-6 rounded-2xl border border-white/25 bg-graphite/70 p-4 text-xs leading-6 text-white">
          {syncMessages.map((msg) => (
            <p key={msg}>{msg}</p>
          ))}
        </div>
      )}

      {!hydrated ? (
        <p className="mt-12 text-sm text-mist">Loading your cart...</p>
      ) : items.length === 0 ? (
        <div className="mt-12 flex min-h-64 flex-col items-center justify-center border-y border-white/15 text-center">
          <h2 className="font-display text-3xl font-bold uppercase tracking-tight">Your cart is empty</h2>
          <p className="mt-3 max-w-sm text-sm leading-6 text-mist">
            Explore our latest pieces across Women, Men, and Accessories.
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
          <ul className="divide-y divide-white/15 border-y border-white/15">
            {items.map(({ product, quantity }) => {
              const isOnSale =
                product.compare_at_price_eur !== null && product.compare_at_price_eur > product.price_eur;
              const lineTotal = product.price_eur * quantity;
              const atMax = quantity >= product.stock;

              return (
                <li key={product.id} className="flex gap-4 py-6 sm:gap-6">
                  <Link
                    href={`/products/${product.slug}`}
                    className="relative aspect-[3/4] w-24 shrink-0 overflow-hidden rounded-xl bg-graphite sm:w-28"
                  >
                    <Image
                      src={product.image_url}
                      alt={product.image_alt || product.name}
                      fill
                      className="object-cover object-center"
                      sizes="112px"
                    />
                  </Link>

                  <div className="flex min-w-0 flex-1 flex-col justify-between gap-4">
                    <div className="flex items-start justify-between gap-4">
                      <div className="min-w-0">
                        <h2 className="truncate text-base font-semibold">
                          <Link href={`/products/${product.slug}`} className="hover:underline underline-offset-4">
                            {product.name}
                          </Link>
                        </h2>
                        <div className="mt-1 flex items-center gap-2 text-xs text-mist">
                          <span>Unit: {formatPrice(product.price_eur)}</span>
                          {isOnSale && (
                            <span className="line-through">{formatPrice(product.compare_at_price_eur!)}</span>
                          )}
                        </div>
                        <p className="mt-1 text-[11px] text-mist">{product.stock} available</p>
                      </div>
                      <p className="shrink-0 text-sm font-semibold">{formatPrice(lineTotal)}</p>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-1 rounded-full border border-white/25 px-2 py-1">
                        <button
                          type="button"
                          onClick={() => updateQuantity(product.id, quantity - 1)}
                          aria-label={`Decrease quantity of ${product.name}`}
                          className="grid size-7 place-items-center rounded-full text-sm font-semibold transition hover:bg-white hover:text-black"
                        >
                          -
                        </button>
                        <span className="min-w-7 text-center text-xs font-semibold tabular-nums">{quantity}</span>
                        <button
                          type="button"
                          disabled={atMax}
                          onClick={() => updateQuantity(product.id, quantity + 1)}
                          aria-label={`Increase quantity of ${product.name}`}
                          className="grid size-7 place-items-center rounded-full text-sm font-semibold transition hover:bg-white hover:text-black disabled:cursor-not-allowed disabled:opacity-35"
                        >
                          +
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeFromCart(product.id)}
                        className="rounded-full border border-white/20 px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.1em] text-white/75 transition hover:border-white hover:bg-white hover:text-black"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>

          <aside className="rounded-[1.5rem] border border-white/15 bg-graphite/60 p-6">
            <h2 className="font-display text-2xl font-bold uppercase tracking-tight">Order Summary</h2>
            <dl className="mt-6 space-y-3 border-b border-white/15 pb-5 text-sm">
              <div className="flex items-center justify-between text-mist">
                <dt>Subtotal</dt>
                <dd>{formatPrice(subtotalEur)}</dd>
              </div>
              <div className="flex items-center justify-between text-mist">
                <dt>Payment</dt>
                <dd>Cash on Delivery</dd>
              </div>
              <div className="flex items-center justify-between pt-2 text-base font-semibold text-white">
                <dt>Total (VAT included)</dt>
                <dd>{formatPrice(subtotalEur)}</dd>
              </div>
            </dl>
            <Link
              href="/checkout"
              className="mt-6 flex min-h-12 w-full items-center justify-center rounded-full bg-white px-6 text-xs font-bold uppercase tracking-[0.14em] text-black transition hover:bg-white/85"
            >
              Proceed to checkout
            </Link>
          </aside>
        </div>
      )}
    </section>
  );
}
