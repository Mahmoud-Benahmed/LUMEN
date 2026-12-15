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
  gallery_images?: string[];
  is_new: boolean;
  created_at: string;
};

const FEATURED_WOMEN_BLAZER_SLUG = "arc-relaxed-blazer";
const FEATURED_WOMEN_BLAZER_GALLERY = [
  "/images/trend-editorial1.png",
  "/images/trend-editorial2.png",
  "/images/trend-editorial3.png",
];

const FEATURED_MEN_BOMBER_SLUG = "noir-utility-bomber";
const FEATURED_MEN_BOMBER_GALLERY = [
  "/images/men/TrendM1.png",
  "/images/men/TrendM2.png",
];

const MEN_BOMBER_RECORD: FallbackProduct = {
  id: "c4f8a1e2-6b3d-4c9a-9e12-7a8b3d4e5f10",
  slug: FEATURED_MEN_BOMBER_SLUG,
  name: "Noir Utility Bomber",
  description: "A clean black zip-up bomber jacket with ribbed trim and a sleeve utility pocket.",
  price_eur: 138,
  compare_at_price_eur: null,
  stock: 18,
  image_url: FEATURED_MEN_BOMBER_GALLERY[0],
  image_alt: "Noir Utility Bomber — black zip-up bomber jacket worn by male model",
  gallery_images: FEATURED_MEN_BOMBER_GALLERY,
  is_new: true,
  created_at: "2026-12-15T22:00:00Z",
  categorySlug: "men",
};

function enrichProduct(product: CatalogProduct): CatalogProduct {
  if (product.slug === FEATURED_WOMEN_BLAZER_SLUG) {
    return {
      ...product,
      image_url: FEATURED_WOMEN_BLAZER_GALLERY[0],
      image_alt: "Arc Relaxed Blazer — tailored plaid women's blazer",
      gallery_images: FEATURED_WOMEN_BLAZER_GALLERY,
    };
  }
  if (product.slug === FEATURED_MEN_BOMBER_SLUG) {
    return {
      ...product,
      image_url: FEATURED_MEN_BOMBER_GALLERY[0],
      image_alt: "Noir Utility Bomber — black zip-up bomber jacket worn by male model",
      gallery_images: FEATURED_MEN_BOMBER_GALLERY,
    };
  }
  return {
    ...product,
    gallery_images: [product.image_url],
  };
}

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

type FallbackProduct = CatalogProduct & { categorySlug: "women" | "men" };

const fallbackCategories: CatalogCategory[] = [
  { id: "cat-women", slug: "women", name: "Women", description: "Easy forms and modern staples for wherever the day goes." },
  { id: "cat-men", slug: "men", name: "Men", description: "Everyday layers and considered essentials, made to move with you." },
  { id: "cat-accessories", slug: "accessories", name: "Accessories", description: "The final details: useful, understated, and made to last." },
];

const fallbackProducts: FallbackProduct[] = [
  {
    id: "w-1",
    slug: "ribbed-knit-midi-dress",
    name: "Ribbed Knit Midi Dress",
    description: "Long-sleeve fine-gauge ribbed knit dress with a clean column silhouette.",
    price_eur: 115,
    compare_at_price_eur: null,
    stock: 14,
    image_url: "/images/women/ribbed-knit-midi-dress.jpg",
    image_alt: "Black ribbed knit midi dress with long sleeves on a clean light studio background",
    is_new: true,
    created_at: "2026-12-10T10:00:00Z",
    categorySlug: "women",
  },
  {
    id: "w-2",
    slug: "silk-relaxed-blouse",
    name: "Silk Relaxed Blouse",
    description: "Fluid ivory mulberry silk button-up blouse with a soft, natural drape.",
    price_eur: 120,
    compare_at_price_eur: null,
    stock: 10,
    image_url: "/images/women/silk-relaxed-blouse.jpg",
    image_alt: "Ivory silk relaxed button-up blouse on a clean light studio background",
    is_new: true,
    created_at: "2026-12-09T10:00:00Z",
    categorySlug: "women",
  },
  {
    id: "w-3",
    slug: "tailored-wool-blazer",
    name: "Tailored Wool Blazer",
    description: "Single-breasted charcoal wool blazer with minimalist notched lapels.",
    price_eur: 185,
    compare_at_price_eur: 220,
    stock: 8,
    image_url: "/images/women/tailored-wool-blazer.jpg",
    image_alt: "Charcoal single-breasted tailored wool blazer on a clean light studio background",
    is_new: false,
    created_at: "2026-12-08T10:00:00Z",
    categorySlug: "women",
  },
  {
    id: "w-4",
    slug: "high-rise-wide-jeans",
    name: "High-Rise Wide Jeans",
    description: "Organic cotton medium-wash denim with a relaxed wide-leg cut.",
    price_eur: 98,
    compare_at_price_eur: null,
    stock: 18,
    image_url: "/images/women/high-rise-wide-jeans.jpg",
    image_alt: "High-rise wide-leg medium-wash indigo denim jeans on a clean light studio background",
    is_new: false,
    created_at: "2026-12-07T10:00:00Z",
    categorySlug: "women",
  },
  {
    id: "w-5",
    slug: "button-front-midi-skirt",
    name: "Button-Front Midi Skirt",
    description: "Lightweight woven midi skirt with covered front buttons and a fluid hem.",
    price_eur: 79,
    compare_at_price_eur: 95,
    stock: 12,
    image_url: "/images/women/pleated-midi-skirt.jpg",
    image_alt: "Button-front polka dot midi skirt on a clean light studio background",
    is_new: false,
    created_at: "2026-12-06T10:00:00Z",
    categorySlug: "women",
  },
  {
    id: "w-6",
    slug: "cashmere-crew-sweater",
    name: "Cashmere Crew Sweater",
    description: "Soft oatmeal cashmere crewneck knit finished with ribbed trims.",
    price_eur: 145,
    compare_at_price_eur: null,
    stock: 9,
    image_url: "/images/women/cashmere-crew-sweater.jpg",
    image_alt: "Oatmeal cashmere crewneck knit sweater on a clean light studio background",
    is_new: true,
    created_at: "2026-12-05T10:00:00Z",
    categorySlug: "women",
  },
  {
    id: "w-7",
    slug: "structured-cotton-top",
    name: "Structured Cotton Top",
    description: "Crisp white organic cotton top with subtle waist darting for clean form.",
    price_eur: 68,
    compare_at_price_eur: null,
    stock: 20,
    image_url: "/images/women/structured-cotton-top.jpg",
    image_alt: "Crisp white structured organic cotton top on a clean light studio background",
    is_new: false,
    created_at: "2026-12-04T10:00:00Z",
    categorySlug: "women",
  },
  {
    id: "w-8",
    slug: "belted-trench-coat",
    name: "Belted Trench Coat",
    description: "Double-breasted water-repellent cotton gabardine trench in sand beige.",
    price_eur: 210,
    compare_at_price_eur: 250,
    stock: 6,
    image_url: "/images/women/belted-trench-coat.jpg",
    image_alt: "Sand beige belted double-breasted trench coat on a clean light studio background",
    is_new: false,
    created_at: "2026-12-03T10:00:00Z",
    categorySlug: "women",
  },
  {
    id: "m-1",
    slug: "the-form-jacket",
    name: "The Form Jacket",
    description: "Lightweight minimalist zip-up outerwear crafted for everyday layering.",
    price_eur: 129,
    compare_at_price_eur: null,
    stock: 11,
    image_url: "/images/men/the-form-jacket.jpg",
    image_alt: "Black minimalist zip-up leather jacket from the LUMEN men collection",
    is_new: true,
    created_at: "2026-12-10T09:00:00Z",
    categorySlug: "men",
  },
  {
    id: "m-2",
    slug: "everyday-trouser",
    name: "Everyday Trouser",
    description: "Relaxed tailored cotton-twill trousers with a clean tapered leg.",
    price_eur: 89,
    compare_at_price_eur: null,
    stock: 16,
    image_url: "/images/men/everyday-trouser.jpg",
    image_alt: "Tailored stone chino trousers from the LUMEN men collection",
    is_new: false,
    created_at: "2026-12-09T09:00:00Z",
    categorySlug: "men",
  },
  {
    id: "m-3",
    slug: "studio-overshirt",
    name: "Studio Overshirt",
    description: "Structured cotton twill overshirt designed to wear open or buttoned.",
    price_eur: 110,
    compare_at_price_eur: null,
    stock: 13,
    image_url: "/images/men/studio-overshirt.jpg",
    image_alt: "Tan structured overshirt layered over a white tee from the LUMEN men collection",
    is_new: true,
    created_at: "2026-12-08T09:00:00Z",
    categorySlug: "men",
  },
  {
    id: "m-4",
    slug: "heavyweight-cotton-tee",
    name: "Heavyweight Cotton Tee",
    description: "260gsm organic cotton crewneck t-shirt with a relaxed boxy fit.",
    price_eur: 45,
    compare_at_price_eur: null,
    stock: 25,
    image_url: "/images/men/heavyweight-cotton-tee.jpg",
    image_alt: "White heavyweight organic cotton crewneck t-shirt on a clean light studio background",
    is_new: false,
    created_at: "2026-12-07T09:00:00Z",
    categorySlug: "men",
  },
  {
    id: "m-5",
    slug: "relaxed-crewneck-sweatshirt",
    name: "Relaxed Crewneck Sweatshirt",
    description: "Brushed organic cotton sweatshirt with dropped shoulders in warm oatmeal.",
    price_eur: 85,
    compare_at_price_eur: 105,
    stock: 15,
    image_url: "/images/men/relaxed-crewneck-sweatshirt.jpg",
    image_alt: "Oatmeal relaxed crewneck sweatshirt on a clean light grey studio background",
    is_new: false,
    created_at: "2026-12-06T09:00:00Z",
    categorySlug: "men",
  },
  {
    id: "m-6",
    slug: "straight-selvedge-jeans",
    name: "Straight Selvedge Jeans",
    description: "Mid-rise straight-leg denim in a clean everyday wash.",
    price_eur: 105,
    compare_at_price_eur: null,
    stock: 14,
    image_url: "/images/men/straight-selvedge-jeans.jpg",
    image_alt: "Straight-leg medium-wash selvedge denim jeans from the LUMEN men collection",
    is_new: false,
    created_at: "2026-12-05T09:00:00Z",
    categorySlug: "men",
  },
  {
    id: "m-7",
    slug: "loopback-cotton-hoodie",
    name: "Loopback Cotton Hoodie",
    description: "Midweight charcoal loopback jersey hoodie with a structured double hood.",
    price_eur: 95,
    compare_at_price_eur: 115,
    stock: 12,
    image_url: "/images/men/loopback-cotton-hoodie.jpg",
    image_alt: "Charcoal loopback cotton pullover hoodie from the LUMEN men collection",
    is_new: false,
    created_at: "2026-12-04T09:00:00Z",
    categorySlug: "men",
  },
  {
    id: "m-8",
    slug: "tailored-wool-suit",
    name: "Tailored Wool Suit",
    description: "Double-breasted charcoal pinstripe wool suit with sharp modern proportions.",
    price_eur: 290,
    compare_at_price_eur: 340,
    stock: 5,
    image_url: "/images/men/tailored-wool-suit.jpg",
    image_alt: "Charcoal pinstripe double-breasted tailored wool suit from the LUMEN men collection",
    is_new: true,
    created_at: "2026-12-03T09:00:00Z",
    categorySlug: "men",
  },
  MEN_BOMBER_RECORD,
];

function getFallbackCollectionData(section: CatalogSection, filters: CollectionFilters): CollectionData {
  const category = section === "new-deals"
    ? null
    : fallbackCategories.find((c) => c.slug === section) ?? null;

  let items = fallbackProducts.filter((p) => {
    if (section === "new-deals") return p.compare_at_price_eur !== null;
    return p.categorySlug === section;
  });

  if (filters.saleOnly) {
    items = items.filter((p) => p.compare_at_price_eur !== null && p.compare_at_price_eur > p.price_eur);
  }
  if (filters.price === "under-75") items = items.filter((p) => p.price_eur <= 75);
  if (filters.price === "75-125") items = items.filter((p) => p.price_eur >= 75 && p.price_eur <= 125);
  if (filters.price === "over-125") items = items.filter((p) => p.price_eur > 125);

  items = [...items].sort((a, b) => {
    if (filters.sort === "price-low") return a.price_eur - b.price_eur;
    if (filters.sort === "price-high") return b.price_eur - a.price_eur;
    if (filters.sort === "newest") return b.created_at.localeCompare(a.created_at);
    return Number(b.is_new) - Number(a.is_new) || b.created_at.localeCompare(a.created_at);
  });

  return { categories: fallbackCategories, category, products: items };
}

export async function getCollectionData(
  section: CatalogSection,
  filters: CollectionFilters,
): Promise<CollectionData> {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    return getFallbackCollectionData(section, filters);
  }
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

  let products = ((productsResult.data ?? []) as unknown as CatalogProduct[]).map(enrichProduct);

  if (section === "new-deals" && !filters.saleOnly && !products.some((p) => p.slug === FEATURED_WOMEN_BLAZER_SLUG)) {
    const { data: featured } = await supabase
      .from("products")
      .select(productColumns)
      .eq("status", "published")
      .eq("slug", FEATURED_WOMEN_BLAZER_SLUG)
      .maybeSingle();

    if (featured) {
      const enriched = enrichProduct(featured as unknown as CatalogProduct);
      const matchesPrice =
        filters.price === "all" ||
        (filters.price === "under-75" && enriched.price_eur <= 75) ||
        (filters.price === "75-125" && enriched.price_eur >= 75 && enriched.price_eur <= 125) ||
        (filters.price === "over-125" && enriched.price_eur > 125);
      if (matchesPrice) {
        products = [enriched, ...products];
      }
    }
  }

  if (section === "men" && !filters.saleOnly && !products.some((p) => p.slug === FEATURED_MEN_BOMBER_SLUG)) {
    const matchesPrice =
      filters.price === "all" ||
      (filters.price === "under-75" && MEN_BOMBER_RECORD.price_eur <= 75) ||
      (filters.price === "75-125" && MEN_BOMBER_RECORD.price_eur >= 75 && MEN_BOMBER_RECORD.price_eur <= 125) ||
      (filters.price === "over-125" && MEN_BOMBER_RECORD.price_eur > 125);
    if (matchesPrice) {
      products = [enrichProduct(MEN_BOMBER_RECORD), ...products];
    }
  }

  return {
    categories: (categoriesResult.data ?? []) as CatalogCategory[],
    category,
    products: filters.saleOnly
      ? products.filter((product) => product.compare_at_price_eur !== null && product.compare_at_price_eur > product.price_eur)
      : products,
  };
}

export async function getProductBySlug(slug: string): Promise<CatalogProduct | null> {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    const found = fallbackProducts.find((p) => p.slug === slug);
    return found ? enrichProduct(found) : null;
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("products")
    .select(productColumns)
    .eq("status", "published")
    .eq("slug", slug)
    .maybeSingle();

  if (error) throw new Error("Unable to load this LUMEN product.");
  if (data) return enrichProduct(data as CatalogProduct);
  if (slug === FEATURED_MEN_BOMBER_SLUG) return enrichProduct(MEN_BOMBER_RECORD);
  return null;
}

export async function getProductsByIds(ids: string[]): Promise<CatalogProduct[]> {
  const uniqueIds = Array.from(new Set(ids.filter(Boolean)));
  if (uniqueIds.length === 0) return [];

  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    return fallbackProducts.filter((p) => uniqueIds.includes(p.id)).map(enrichProduct);
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("products")
    .select(productColumns)
    .eq("status", "published")
    .in("id", uniqueIds);

  if (error) throw new Error("Unable to verify LUMEN product availability.");
  return ((data ?? []) as CatalogProduct[]).map(enrichProduct);
}
