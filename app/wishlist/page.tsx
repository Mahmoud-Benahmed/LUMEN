"use client";

import Image from "next/image";
import Link from "next/link";
import { useCart, useFavorites } from "@/components/StoreProvider";
import { formatPrice } from "@/lib/format";

export default function WishlistPage() {
  const { favorites, hydrated, removeFavorite } = useFavorites();
  const { addToCart, getQuantity, hydrated: cartHydrated } = useCart();

  return (
    <section className="mx-auto min-h-[75vh] max-w-[1440px] px-5 pb-20 pt-28 md:px-12 md:pb-28 md:pt-36 lg:px-20">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-white/15 pb-8">
        <div>
          <p className="eyebrow">SAVED PIECES</p>
          <h1 className="mt-3 font-display text-5xl font-extrabold uppercase leading-[0.9] tracking-[-0.05em] md:text-7xl">
            Favorites
          </h1>
        </div>
        <p className="text-xs uppercase tracking-[0.14em] text-mist">
          {hydrated ? `${favorites.length} ${favorites.length === 1 ? "piece" : "pieces"}` : "Loading..."}
        </p>
      </header>

      {!hydrated ? (
        <p className="mt-12 text-sm text-mist">Loading your favorites...</p>
      ) : favorites.length === 0 ? (
        <div className="mt-12 flex min-h-64 flex-col items-center justify-center border-y border-white/15 text-center">
          <h2 className="font-display text-3xl font-bold uppercase tracking-tight">No favorites yet</h2>
          <p className="mt-3 max-w-sm text-sm leading-6 text-mist">
            Tap the heart icon on any piece to save it here for later.
          </p>
          <Link
            href="/women"
            className="mt-6 rounded-full bg-white px-6 py-3 text-xs font-bold uppercase tracking-[0.12em] text-black transition hover:bg-white/85"
          >
            Explore collection
          </Link>
        </div>
      ) : (
        <div className="mt-10 grid grid-cols-2 gap-x-3 gap-y-9 sm:grid-cols-2 md:gap-x-5 md:gap-y-12 lg:grid-cols-4">
          {favorites.map((product) => {
            const isOnSale =
              product.compare_at_price_eur !== null && product.compare_at_price_eur > product.price_eur;
            const qtyInCart = cartHydrated ? getQuantity(product.id) : 0;
            const outOfStock = product.stock <= 0;
            const atLimit = qtyInCart >= product.stock;

            return (
              <article key={product.id} className="flex min-w-0 flex-col">
                <Link
                  href={`/products/${product.slug}`}
                  className="relative aspect-[4/5] overflow-hidden rounded-t-[1.5rem] bg-graphite"
                >
                  <Image
                    src={product.image_url}
                    alt={product.image_alt || product.name}
                    fill
                    className="object-cover object-center transition duration-700 hover:scale-105"
                    sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                  />
                </Link>

                <div className="mt-3 flex flex-1 items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h2 className="truncate text-sm font-semibold md:text-base">
                      <Link href={`/products/${product.slug}`} className="hover:underline underline-offset-4">
                        {product.name}
                      </Link>
                    </h2>
                    <p className="mt-1 text-[10px] uppercase tracking-[0.12em] text-mist">VAT included</p>
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-1 text-sm">
                    <span>{formatPrice(product.price_eur)}</span>
                    {isOnSale && (
                      <span className="text-xs text-mist line-through">
                        {formatPrice(product.compare_at_price_eur!)}
                      </span>
                    )}
                  </div>
                </div>

                <div className="mt-3 flex flex-col gap-2">
                  <button
                    type="button"
                    disabled={outOfStock || atLimit}
                    onClick={() => addToCart(product, 1)}
                    className="w-full rounded-full bg-white px-4 py-2.5 text-xs font-bold uppercase tracking-[0.12em] text-black transition hover:bg-white/85 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    {outOfStock ? "Sold out" : atLimit ? `In cart (${qtyInCart})` : "Add to cart"}
                  </button>
                  <button
                    type="button"
                    onClick={() => removeFavorite(product.id)}
                    className="w-full rounded-full border border-white/20 px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-white/75 transition hover:border-white hover:bg-white hover:text-black"
                  >
                    Remove
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
