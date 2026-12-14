import { notFound } from "next/navigation";
import CollectionPage from "@/components/CollectionPage";
import { getCollectionData, type CatalogSection, type PriceBand, type SortOrder } from "@/lib/catalog";

const titles: Record<string, string> = {
  men: "Men",
  women: "Women",
  accessories: "Accessories",
  "new-deals": "New Deals",
  search: "Search",
  wishlist: "Wishlist",
  cart: "Cart",
};

const catalogSections = new Set<CatalogSection>(["men", "women", "accessories", "new-deals"]);
const priceBands = new Set<PriceBand>(["all", "under-75", "75-125", "over-125"]);
const sortOrders = new Set<SortOrder>(["featured", "newest", "price-low", "price-high"]);

type PageProps = {
  params: Promise<{ section: string }>;
  searchParams: Promise<{ sale?: string; price?: string; sort?: string }>;
};

export async function generateMetadata({ params }: PageProps) {
  const { section } = await params;
  return {
    title: titles[section] ? `${titles[section]} | LUMEN` : "Collection | LUMEN",
    description: `Shop the LUMEN ${titles[section] ?? "collection"} in EUR, with VAT included.`,
  };
}

export default async function Section({ params, searchParams }: PageProps) {
  const [{ section }, search] = await Promise.all([params, searchParams]);
  const title = titles[section];
  if (!title) notFound();

  if (!catalogSections.has(section as CatalogSection)) {
    return (
      <section className="min-h-[70vh] px-5 py-28 md:py-36">
        <h1 className="font-display text-5xl font-extrabold uppercase md:text-7xl">{title}</h1>
        <p className="mt-4 text-mist">This page is coming in a later phase.</p>
      </section>
    );
  }

  const filters = {
    saleOnly: search.sale === "1",
    price: priceBands.has(search.price as PriceBand) ? search.price as PriceBand : "all",
    sort: sortOrders.has(search.sort as SortOrder) ? search.sort as SortOrder : "featured",
  };
  const data = await getCollectionData(section as CatalogSection, filters);

  if (section !== "new-deals" && !data.category) notFound();

  return <CollectionPage section={section as CatalogSection} categories={data.categories} products={data.products} filters={filters} />;
}
