"use client";

import { useState } from "react";
import Link from "next/link";
import type { CatalogProduct } from "@/lib/catalog";
import { formatPrice } from "@/lib/format";
import { useCart, useFavorites } from "@/components/StoreProvider";

function HeartIcon({ filled }: { filled: boolean }) {
  return (
    <svg viewBox="0 0 24 24" fill={filled ? "currentColor" : "none"} aria-hidden="true" className="size-4">
      <path
        d="M20.4 8.7c0 4.1-8.4 10-8.4 10s-8.4-5.9-8.4-10a4.5 4.5 0 0 1 8.4-2.3 4.5 4.5 0 0 1 8.4 2.3Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function ProductDetailClient({ product }: { product: CatalogProduct }) {
  const { addToCart, updateQuantity, removeFromCart, getQuantity, hydrated } = useCart();
  const { isFavorite, toggleFavorite, hydrated: favHydrated } = useFavorites();
  const [selectedQty, setSelectedQty] = useState(1);
  const [feedback, setFeedback] = useState<string | null>(null);

  const qtyInCart = hydrated ? getQuantity(product.id) : 0;
  const favorited = favHydrated ? isFavorite(product.id) : false;
  const outOfStock = product.stock <= 0;
  const remaining = Math.max(0, product.stock - qtyInCart);

  const handleAdd = () => {
    const res = addToCart(product, selectedQty);
    if (res.added > 0) {
      setFeedback(res.capped ? `Added ${res.added} (maximum stock reached).` : `Added ${res.added} to cart.`);
    } else {
      setFeedback("Maximum available stock is already in your cart.");
    }
    setSelectedQty(1);
  };

  return (
    <div className="mt-8 space-y-6">
      <div className="flex flex-wrap items-center gap-3 text-xs text-mist">
        <span>{outOfStock ? "Out of stock" : `${product.stock} in stock`}</span>
        <span>·</span>
        <span>Cash on Delivery</span>
        <span>·</span>
        <span>VAT included</span>
      </div>

      {!outOfStock && (
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center rounded-full border border-white/25 px-2 py-1">
            <button
              type="button"
              onClick={() => setSelectedQty((q) => Math.max(1, q - 1))}
              aria-label="Decrease quantity"
              className="grid size-9 place-items-center rounded-full text-base font-semibold text-white transition hover:bg-white hover:text-black"
            >
              -
            </button>
            <span className="min-w-9 text-center text-sm font-semibold tabular-nums">{selectedQty}</span>
            <button
              type="button"
              disabled={selectedQty >= Math.max(1, remaining)}
              onClick={() => setSelectedQty((q) => Math.min(Math.max(1, remaining), q + 1))}
              aria-label="Increase quantity"
              className="grid size-9 place-items-center rounded-full text-base font-semibold text-white transition hover:bg-white hover:text-black disabled:cursor-not-allowed disabled:opacity-35"
            >
              +
            </button>
          </div>

          <button
            type="button"
            disabled={remaining === 0}
            onClick={handleAdd}
            className="min-h-11 flex-1 rounded-full bg-white px-6 py-3 text-xs font-bold uppercase tracking-[0.12em] text-black transition hover:bg-white/85 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {remaining === 0 ? "Max stock in cart" : "Add to cart"}
          </button>

          <button
            type="button"
            onClick={() => toggleFavorite(product)}
            aria-pressed={favorited}
            aria-label={favorited ? `Remove ${product.name} from favorites` : `Save ${product.name} to favorites`}
            className={`inline-flex min-h-11 items-center gap-2 rounded-full border px-5 text-xs font-semibold uppercase tracking-[0.12em] transition ${
              favorited
                ? "border-white bg-white text-black"
                : "border-white/25 text-white hover:border-white"
            }`}
          >
            <HeartIcon filled={favorited} />
            <span>{favorited ? "Saved" : "Save"}</span>
          </button>
        </div>
      )}

      {outOfStock && (
        <div className="flex items-center gap-3">
          <button
            type="button"
            disabled
            className="min-h-11 flex-1 cursor-not-allowed rounded-full border border-white/15 px-6 text-xs font-semibold uppercase tracking-[0.12em] text-white/40"
          >
            Sold out
          </button>
          <button
            type="button"
            onClick={() => toggleFavorite(product)}
            aria-pressed={favorited}
            aria-label={favorited ? `Remove ${product.name} from favorites` : `Save ${product.name} to favorites`}
            className={`inline-flex min-h-11 items-center gap-2 rounded-full border px-5 text-xs font-semibold uppercase tracking-[0.12em] transition ${
              favorited
                ? "border-white bg-white text-black"
                : "border-white/25 text-white hover:border-white"
            }`}
          >
            <HeartIcon filled={favorited} />
            <span>{favorited ? "Saved" : "Save"}</span>
          </button>
        </div>
      )}

      {feedback && (
        <p role="status" aria-live="polite" className="text-xs text-white/80">
          {feedback}
        </p>
      )}

      {qtyInCart > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/15 bg-graphite/60 p-4 text-xs">
          <div>
            <p className="font-semibold text-white">
              In your cart: {qtyInCart} ({formatPrice(product.price_eur * qtyInCart)})
            </p>
            <div className="mt-2 flex items-center gap-2">
              <button
                type="button"
                onClick={() => updateQuantity(product.id, qtyInCart - 1)}
                className="rounded-full border border-white/20 px-2.5 py-1 hover:border-white"
                aria-label="Decrease cart quantity"
              >
                -
              </button>
              <button
                type="button"
                disabled={qtyInCart >= product.stock}
                onClick={() => updateQuantity(product.id, qtyInCart + 1)}
                className="rounded-full border border-white/20 px-2.5 py-1 hover:border-white disabled:opacity-35"
                aria-label="Increase cart quantity"
              >
                +
              </button>
              <button
                type="button"
                onClick={() => removeFromCart(product.id)}
                className="ml-2 rounded-full border border-white/20 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.1em] text-white/75 transition hover:border-white hover:bg-white hover:text-black"
              >
                Remove
              </button>
            </div>
          </div>
          <Link
            href="/cart"
            className="rounded-full bg-white px-4 py-2 text-[11px] font-bold uppercase tracking-[0.12em] text-black transition hover:bg-white/85"
          >
            View cart
          </Link>
        </div>
      )}
    </div>
  );
}
