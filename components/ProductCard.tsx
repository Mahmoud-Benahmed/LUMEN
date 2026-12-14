import Image from "next/image";
import type { CatalogProduct } from "@/lib/catalog";

const euro = new Intl.NumberFormat("en-IE", {
  style: "currency",
  currency: "EUR",
  maximumFractionDigits: 0,
});

export default function ProductCard({ product, index }: { product: CatalogProduct; index: number }) {
  const isOnSale = product.compare_at_price_eur !== null && product.compare_at_price_eur > product.price_eur;
  const discount = isOnSale
    ? Math.round((1 - product.price_eur / product.compare_at_price_eur!) * 100)
    : 0;

  return (
    <article className="group min-w-0">
      <div className="relative aspect-[4/5] overflow-hidden rounded-t-[1.5rem] bg-graphite">
        <Image
          src={product.image_url}
          alt={product.image_alt || product.name}
          fill
          loading={index < 4 ? "eager" : "lazy"}
          className={`object-cover transition duration-700 group-hover:scale-105 ${index % 3 === 1 ? "object-[62%_center]" : index % 3 === 2 ? "object-[38%_center]" : "object-center"}`}
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
        />
        <div className="absolute left-3 top-3 flex flex-wrap gap-2">
          {product.is_new && <span className="bg-white px-2.5 py-1 text-[9px] font-bold tracking-[0.14em] text-black">NEW</span>}
          {isOnSale && <span className="bg-white px-2.5 py-1 text-[9px] font-bold tracking-[0.14em] text-black">-{discount}%</span>}
        </div>
        {product.stock === 0 && <span className="absolute bottom-3 left-3 bg-black/80 px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.14em] text-white">Sold out</span>}
      </div>
      <div className="mt-3 flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h2 className="truncate text-sm font-semibold md:text-base">{product.name}</h2>
          <p className="mt-1 line-clamp-2 text-xs leading-5 text-mist">{product.description}</p>
          <p className="mt-2 text-[10px] uppercase tracking-[0.12em] text-mist">VAT included</p>
        </div>
        <div className="flex shrink-0 flex-col items-end gap-1 text-sm">
          <span>{euro.format(product.price_eur)}</span>
          {isOnSale && <span className="text-xs text-mist line-through">{euro.format(product.compare_at_price_eur!)}</span>}
        </div>
      </div>
    </article>
  );
}
