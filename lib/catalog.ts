import { createClient } from "@/lib/supabase/server";

export type CatalogSection = "men" | "women" | "accessories" | "new-deals";
export type PriceBand = "all" | "under-75" | "75-125" | "over-125";
export type SortOrder = "featured" | "newest" | "price-low" | "price-high";

export type CatalogCategory = {
  id: string;
  slug: string;
  name: string;
  description: string;
};

export type CatalogProduct = {
  id: string;
  slug: string;
  name: string;
  description: string;
  price_eur: number;
  compare_at_price_eur: number | null;
  stock: number;
  image_url: string;
  image_alt: string;
  is_new: boolean;
  created_at: string;
};

export type CollectionFilters = {
  saleOnly: boolean;
  price: PriceBand;
  sort: SortOrder;
};

export type CollectionData = {
  categories: CatalogCategory[];
  category: CatalogCategory | null;
  products: CatalogProduct[];
};

const productColumns = "id, slug, name, description, price_eur, compare_at_price_eur, stock, image_url, image_alt, is_new, created_at";

export async function getCollectionData(
  section: CatalogSection,
  filters: CollectionFilters,
): Promise<CollectionData> {
  const supabase = await createClient();
  const [categoriesResult, categoryResult] = await Promise.all([
    supabase.from("categories").select("id, slug, name, description").order("name"),
    section === "new-deals"
      ? Promise.resolve({ data: null, error: null })
      : supabase.from("categories").select("id, slug, name, description").eq("slug", section).maybeSingle(),
  ]);

  if (categoriesResult.error) throw new Error("Unable to load the LUMEN categories.");
  if (categoryResult.error) throw new Error("Unable to load this LUMEN category.");

  const category = categoryResult.data as CatalogCategory | null;
  if (section !== "new-deals" && !category) return { categories: [], category: null, products: [] };

  let productQuery = supabase
    .from("products")
    .select(productColumns)
    .eq("status", "published");

  if (category) productQuery = productQuery.eq("category_id", category.id);
  if (section === "new-deals") {
    productQuery = productQuery.not("compare_at_price_eur", "is", null);
  }
  if (filters.saleOnly) productQuery = productQuery.not("compare_at_price_eur", "is", null);

  if (filters.price === "under-75") productQuery = productQuery.lte("price_eur", 75);
  if (filters.price === "75-125") productQuery = productQuery.gte("price_eur", 75).lte("price_eur", 125);
  if (filters.price === "over-125") productQuery = productQuery.gt("price_eur", 125);

  if (filters.sort === "price-low") {
    productQuery = productQuery.order("price_eur", { ascending: true });
  } else if (filters.sort === "price-high") {
    productQuery = productQuery.order("price_eur", { ascending: false });
  } else if (filters.sort === "newest") {
    productQuery = productQuery.order("created_at", { ascending: false });
  } else {
    productQuery = productQuery.order("is_new", { ascending: false }).order("created_at", { ascending: false });
  }

  const productsResult = await productQuery;
  if (productsResult.error) throw new Error("Unable to load the LUMEN product catalog.");

  const products = (productsResult.data ?? []) as unknown as CatalogProduct[];
  return {
    categories: (categoriesResult.data ?? []) as CatalogCategory[],
    category,
    products: filters.saleOnly
      ? products.filter((product) => product.compare_at_price_eur !== null && product.compare_at_price_eur > product.price_eur)
      : products,
  };
}
