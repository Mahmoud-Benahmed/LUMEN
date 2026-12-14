import Link from "next/link";
export default function Home() {
  return (
    <section className="grid min-h-[80vh] place-content-center justify-items-center gap-8 px-5 text-center">
      <h1 className="font-display text-5xl font-light md:text-8xl">Wear the light</h1>
      <Link href="/new-deals" className="rounded-full bg-white px-8 py-3 text-sm font-semibold text-ink">Shop now</Link>
    </section>
  );
}
