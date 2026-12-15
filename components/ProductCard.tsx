"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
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

export default function ProductCard({ product, index }: { product: CatalogProduct; index: number }) {
  const { addToCart, updateQuantity, removeFromCart, getQuantity, hydrated } = useCart();
  const { isFavorite, toggleFavorite, hydrated: favHydrated } = useFavorites();
  const [addedFeedback, setAddedFeedback] = useState(false);

  useEffect(() => {
    if (!addedFeedback) return;
    const timer = window.setTimeout(() => setAddedFeedback(false), 2000);
    return () => window.clearTimeout(timer);
  }, [addedFeedback]);

  const isOnSale = product.compare_at_price_eur !== null && product.compare_at_price_eur > product.price_eur;
  const discount = isOnSale ? Math.round((1 - product.price_eur / product.compare_at_price_eur!) * 100) : 0;

  const qtyInCart = hydrated ? getQuantity(product.id) : 0;
  const favorited = favHydrated ? isFavorite(product.id) : false;
  const outOfStock = product.stock <= 0;
  const atStockLimit = qtyInCart >= product.stock;

  return (
    <article className="group flex min-w-0 flex-col">
      <div className="relative aspect-[4/5] overflow-hidden rounded-t-[1.5rem] bg-graphite">
        <Link href={`/products/${product.slug}`} className="block size-full focus-visible:outline-white">
          <Image
            src={product.image_url}
            alt={product.image_alt || product.name}
            fill
            loading={index < 4 ? "eager" : "lazy"}
            className="object-cover object-[50%_14%] transition duration-700 group-hover:scale-105"
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          />
        </Link>
        <div className="pointer-events-none absolute left-3 top-3 flex flex-wrap gap-2">
          {product.is_new && <span className="bg-white px-2.5 py-1 text-[9px] font-bold tracking-[0.14em] text-black">NEW</span>}
          {isOnSale && <span className="bg-white px-2.5 py-1 text-[9px] font-bold tracking-[0.14em] text-black">-{discount}%</span>}
        </div>
        <button
          type="button"
          onClick={(event) => {
            event.preventDefault();
            event.stopPropagation();
            toggleFavorite(product);
          }}
          aria-pressed={favorited}
          aria-label={favorited ? `Remove ${product.name} from favorites` : `Save ${product.name} to favorites`}
          className={`absolute right-3 top-3 grid size-9 place-items-center rounded-full border backdrop-blur-md transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-white ${
            favorited
              ? "border-white bg-white text-black"
              : "border-white/25 bg-black/45 text-white hover:border-white hover:bg-black/70"
          }`}
        >
          <HeartIcon filled={favorited} />
        </button>
        {outOfStock && (
          <span className="pointer-events-none absolute bottom-3 left-3 bg-black/80 px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.14em] text-white">
            Sold out
          </span>
        )}
      </div>

      <div className="mt-3 flex flex-1 items-start justify-between gap-2">
        <div className="min-w-0">
          <h2 className="truncate text-sm font-semibold md:text-base">
            <Link href={`/products/${product.slug}`} className="hover:underline underline-offset-4 focus-visible:outline-white">
              {product.name}
            </Link>
          </h2>
          <p className="mt-1 line-clamp-2 text-xs leading-5 text-mist">{product.description}</p>
          <p className="mt-2 text-[10px] uppercase tracking-[0.12em] text-mist">VAT included</p>
        </div>
        <div className="flex shrink-0 flex-col items-end gap-1 text-sm">
          <span>{formatPrice(product.price_eur)}</span>
          {isOnSale && <span className="text-xs text-mist line-through">{formatPrice(product.compare_at_price_eur!)}</span>}
        </div>
      </div>

      <div className="mt-3">
        {outOfStock ? (
          <button
            type="button"
            disabled
            className="w-full cursor-not-allowed rounded-full border border-white/15 px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] text-white/40"
          >
            Sold out
          </button>
        ) : qtyInCart === 0 ? (
          <button
            type="button"
            onClick={(event) => {
              event.preventDefault();
              event.stopPropagation();
              const res = addToCart(product, 1);
              if (res.added > 0) setAddedFeedback(true);
            }}
            className="w-full rounded-full border border-white/25 px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] text-white transition hover:border-white hover:bg-white hover:text-black focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
          >
            Add to cart
          </button>
        ) : (
          <div className="flex items-center justify-between gap-1 rounded-full border border-white/30 bg-white/5 px-1.5 py-1 sm:gap-2 sm:px-2">
            <div className="flex items-center gap-0.5 sm:gap-1">
              <button
                type="button"
                onClick={() => updateQuantity(product.id, qtyInCart - 1)}
                aria-label={`Decrease quantity of ${product.name}`}
                className="grid size-7 place-items-center rounded-full text-sm font-semibold text-white transition hover:bg-white hover:text-black"
              >
                -
              </button>
              <span className="min-w-6 text-center text-xs font-semibold tabular-nums" aria-live="polite">
                {qtyInCart}
              </span>
              <button
                type="button"
                disabled={atStockLimit}
                onClick={() => {
                  const res = addToCart(product, 1);
                  if (res.added > 0) setAddedFeedback(true);
                }}
                aria-label={`Increase quantity of ${product.name}`}
                className="grid size-7 place-items-center rounded-full text-sm font-semibold text-white transition hover:bg-white hover:text-black disabled:cursor-not-allowed disabled:opacity-35"
              >
                +
              </button>
            </div>
            <button
              type="button"
              onClick={(event) => {
                event.preventDefault();
                event.stopPropagation();
                removeFromCart(product.id);
              }}
              aria-label={`Remove ${product.name} from cart`}
              className="rounded-full px-2 py-1.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-white/75 transition hover:bg-white hover:text-black focus-visible:outline-white sm:px-3 sm:tracking-[0.12em]"
            >
              Remove
            </button>
          </div>
        )}
        {addedFeedback && (
          <p role="status" aria-live="polite" className="mt-1.5 text-[11px] font-medium text-white">
            Added to cart
          </p>
        )}
        {!outOfStock && atStockLimit && (
          <p className="mt-1.5 text-[10px] text-mist">Max stock reached ({product.stock} available)</p>
        )}
      </div>
    </article>
  );
}
