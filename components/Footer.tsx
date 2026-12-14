import Link from "next/link";
import Logo from "./Logo";

const footerLinks = [
  { title: "Explore", links: [["Men", "/men"], ["Women", "/women"], ["Accessories", "/accessories"], ["New Deals", "/new-deals"]] },
  { title: "LUMEN", links: [["Our story", "/#about"], ["Search", "/search"], ["Wishlist", "/wishlist"], ["Account", "/account"]] },
  { title: "Need a hand?", links: [["Contact", "mailto:hello@lumen.example"], ["Delivery & returns", "/delivery"], ["FAQs", "/faq"]] },
];

export default function Footer() {
  return (
    <footer className="border-t border-white/10 px-5 pb-6 pt-12 md:px-12 md:pt-16 lg:px-20">
      <div className="mx-auto max-w-[1440px]">
        <div className="grid gap-10 md:grid-cols-[1fr_1.4fr] md:gap-16">
          <div><p className="eyebrow">GOOD THINGS, OCCASIONALLY</p><h2 className="mt-3 max-w-sm font-display text-3xl font-bold tracking-[-0.04em]">A little more LUMEN in your inbox.</h2><p className="mt-3 max-w-sm text-sm leading-6 text-mist">Collection notes, new arrivals and things worth knowing.</p><p className="mt-6 border-b border-white/20 pb-3 text-xs text-white/55">Newsletter sign-up opens soon.</p></div>
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3">{footerLinks.map((column) => <div key={column.title}><h3 className="text-[10px] font-semibold uppercase tracking-[0.18em] text-white/45">{column.title}</h3><ul className="mt-4 flex flex-col gap-3">{column.links.map(([label, href]) => <li key={label}><Link href={href} className="text-sm text-white/80 transition hover:text-white">{label}</Link></li>)}</ul></div>)}</div>
        </div>
        <div className="mt-16 md:mt-24"><Logo className="w-full" /></div>
        <div className="mt-5 flex flex-col gap-3 border-t border-white/10 pt-5 text-[10px] tracking-wide text-white/45 sm:flex-row sm:items-center sm:justify-between"><p>© 2026 LUMEN. Made for the everyday.</p><p>EUR · VAT included · Visa &nbsp; Mastercard &nbsp; PayPal</p></div>
      </div>
    </footer>
  );
}
