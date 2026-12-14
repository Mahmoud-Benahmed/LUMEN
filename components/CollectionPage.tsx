import Link from "next/link";
import type { CatalogCategory, CatalogProduct, CatalogSection, CollectionFilters, PriceBand, SortOrder } from "@/lib/catalog";
import ProductCard from "@/components/ProductCard";

const sectionCopy: Record<CatalogSection, { title: string; description: string }> = {
  men: { title: "Men", description: "Everyday layers and considered essentials, made to move with you." },
  women: { title: "Women", description: "Easy forms and modern staples for wherever the day goes." },
  accessories: { title: "Accessories", description: "The final details: useful, understated, and made to last." },
  "new-deals": { title: "New Deals", description: "Considered LUMEN essentials, now available at a lower price." },
};

const priceBands: { value: PriceBand; label: string }[] = [
  { value: "all", label: "All prices" },
  { value: "under-75", label: "Under €75" },
  { value: "75-125", label: "€75–€125" },
  { value: "over-125", label: "Over €125" },
];

const sortOrders: { value: SortOrder; label: string }[] = [
  { value: "featured", label: "Featured" },
  { value: "newest", label: "Newest" },
  { value: "price-low", label: "Price: low to high" },
  { value: "price-high", label: "Price: high to low" },
];

export default function CollectionPage({
  section,
  categories,
  products,
  filters,
}: {
  section: CatalogSection;
  categories: CatalogCategory[];
  products: CatalogProduct[];
  filters: CollectionFilters;
}) {
  const copy = sectionCopy[section];

  return (
    <section className="mx-auto min-h-[70vh] max-w-[1600px] px-5 pb-20 pt-28 md:px-12 md:pb-28 md:pt-36 lg:px-20">
      <header className="max-w-3xl">
        <p className="eyebrow">THE LUMEN COLLECTION</p>
        <h1 className="mt-4 text-balance font-display text-6xl font-extrabold uppercase leading-[0.9] tracking-[-0.055em] md:text-8xl">{copy.title}</h1>
        <p className="mt-5 max-w-xl text-sm leading-7 text-mist md:text-base">{copy.description}</p>
      </header>

      <nav aria-label="Shop categories" className="mt-9 flex flex-wrap gap-2">
        {categories.map((category) => {
          const active = category.slug === section;
          return (
            <Link
              key={category.id}
              href={`/${category.slug}`}
              aria-current={active ? "page" : undefined}
              className={`rounded-full border px-4 py-2 text-xs font-semibold transition ${active ? "border-white bg-white text-black" : "border-white/20 text-white/70 hover:border-white/60 hover:text-white"}`}
            >
              {category.name}
            </Link>
          );
        })}
        <Link
          href="/new-deals"
          aria-current={section === "new-deals" ? "page" : undefined}
          className={`rounded-full border px-4 py-2 text-xs font-semibold transition ${section === "new-deals" ? "border-white bg-white text-black" : "border-white/20 text-white/70 hover:border-white/60 hover:text-white"}`}
        >
          New Deals
        </Link>
      </nav>

      <form action={`/${section}`} method="get" className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4 border-y border-white/15 py-4">
        <label className="flex items-center gap-2.5 text-sm text-white/80">
          <input
            type="checkbox"
            name="sale"
            value="1"
            defaultChecked={filters.saleOnly}
            className="size-4 accent-white"
          />
          On sale
        </label>
        <label className="flex items-center gap-2 text-sm text-white/70">
          <span>Price</span>
          <select name="price" defaultValue={filters.price} className="min-h-10 rounded-full border border-white/20 bg-ink px-3 text-sm text-white focus-visible:outline-white">
            {priceBands.map((band) => <option key={band.value} value={band.value}>{band.label}</option>)}
          </select>
        </label>
        <label className="flex items-center gap-2 text-sm text-white/70">
          <span>Sort</span>
          <select name="sort" defaultValue={filters.sort} className="min-h-10 rounded-full border border-white/20 bg-ink px-3 text-sm text-white focus-visible:outline-white">
            {sortOrders.map((order) => <option key={order.value} value={order.value}>{order.label}</option>)}
          </select>
        </label>
        <button type="submit" className="min-h-10 rounded-full bg-white px-5 text-xs font-bold uppercase tracking-[0.12em] text-black transition hover:bg-white/85">Apply</button>
        <Link href={`/${section}`} className="text-xs font-semibold text-white/60 underline underline-offset-4 transition hover:text-white">Reset</Link>
      </form>

      <div className="flex items-center justify-between gap-4 py-5 text-xs text-mist">
        <p aria-live="polite">{products.length} {products.length === 1 ? "piece" : "pieces"}</p>
        <p>EUR · VAT included</p>
      </div>

      {products.length > 0 ? (
        <div className="grid grid-cols-2 gap-x-3 gap-y-9 sm:grid-cols-2 md:gap-x-5 md:gap-y-12 lg:grid-cols-4">
          {products.map((product, index) => <ProductCard key={product.id} product={product} index={index} />)}
        </div>
      ) : (
        <div className="flex min-h-56 flex-col items-center justify-center border-y border-white/15 text-center">
          <h2 className="font-display text-3xl font-bold uppercase tracking-tight">No pieces found</h2>
          <p className="mt-3 max-w-sm text-sm leading-6 text-mist">Try another price range or clear the sale filter to see the full collection.</p>
          <Link href={`/${section}`} className="mt-5 border-b border-white pb-1 text-sm font-semibold">Reset filters</Link>
        </div>
      )}
    </section>
  );
}
