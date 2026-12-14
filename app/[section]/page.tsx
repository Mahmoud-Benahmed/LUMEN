import { notFound } from "next/navigation";
const titles: Record<string, string> = { men: "Men", women: "Women", accessories: "Accessories", "new-deals": "New Deals", search: "Search", wishlist: "Wishlist", cart: "Cart" };
export default async function Section({ params }: { params: Promise<{ section: string }> }) {
  const title = titles[(await params).section];
  if (!title) notFound();
  return (
    <section className="min-h-[70vh] px-5 py-16">
      <h1 className="font-display text-5xl font-light md:text-7xl">{title}</h1>
      <p className="mt-4 text-mist">This page is coming in a later phase.</p>
    </section>
  );
}
