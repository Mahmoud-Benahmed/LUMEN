import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import ProductDetailClient from "@/components/ProductDetailClient";
import { getProductBySlug } from "@/lib/catalog";
import { formatPrice } from "@/lib/format";

type ProductPageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: ProductPageProps) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return { title: "Product | LUMEN" };
  return {
    title: `${product.name} | LUMEN`,
    description: product.description,
  };
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  const isOnSale = product.compare_at_price_eur !== null && product.compare_at_price_eur > product.price_eur;
  const discount = isOnSale ? Math.round((1 - product.price_eur / product.compare_at_price_eur!) * 100) : 0;

  return (
    <section className="mx-auto min-h-[75vh] max-w-[1440px] px-5 pb-20 pt-28 md:px-12 md:pb-28 md:pt-36 lg:px-20">
      <nav aria-label="Breadcrumb" className="mb-8 flex items-center gap-2 text-xs text-mist">
        <Link href="/" className="hover:text-white">Home</Link>
        <span>/</span>
        <Link href="/new-deals" className="hover:text-white">Collection</Link>
        <span>/</span>
        <span className="text-white">{product.name}</span>
      </nav>

      <div className="grid gap-10 md:grid-cols-2 md:items-start md:gap-14">
        <div className="relative aspect-[3/4] overflow-hidden rounded-[1.5rem] bg-graphite">
          <Image
            src={product.image_url}
            alt={product.image_alt || product.name}
            fill
            priority
            className="object-cover object-center"
            sizes="(max-width: 768px) 100vw, 50vw"
          />
          <div className="absolute left-4 top-4 flex gap-2">
            {product.is_new && <span className="bg-white px-3 py-1 text-[10px] font-bold tracking-[0.14em] text-black">NEW</span>}
            {isOnSale && <span className="bg-white px-3 py-1 text-[10px] font-bold tracking-[0.14em] text-black">-{discount}%</span>}
          </div>
        </div>

        <div className="md:py-6">
          <p className="eyebrow">THE LUMEN COLLECTION</p>
          <h1 className="mt-3 font-display text-4xl font-extrabold uppercase tracking-[-0.04em] md:text-6xl">
            {product.name}
          </h1>

          <div className="mt-5 flex items-baseline gap-3">
            <span className="text-2xl font-semibold">{formatPrice(product.price_eur)}</span>
            {isOnSale && (
              <span className="text-base text-mist line-through">{formatPrice(product.compare_at_price_eur!)}</span>
            )}
          </div>

          <p className="mt-5 max-w-xl text-sm leading-7 text-mist md:text-base">{product.description}</p>

          <ProductDetailClient product={product} />
        </div>
      </div>
    </section>
  );
}
