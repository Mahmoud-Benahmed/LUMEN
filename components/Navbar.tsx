"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import Logo from "./Logo";
import LumenRadio from "./LumenRadio";
import { useCart, useFavorites } from "./StoreProvider";

const links = [["Men", "/men"], ["Women", "/women"], ["Accessories", "/accessories"], ["New Deals", "/new-deals"]];

function HeartIcon() { return <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className="size-5"><path d="M20.4 8.7c0 4.1-8.4 10-8.4 10s-8.4-5.9-8.4-10a4.5 4.5 0 0 1 8.4-2.3 4.5 4.5 0 0 1 8.4 2.3Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"/></svg>; }
function BagIcon() { return <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className="size-5"><path d="M5 8h14l1 12H4L5 8Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"/><path d="M9 9V6a3 3 0 0 1 6 0v3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg>; }

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();
  const { itemCount, hydrated: cartHydrated } = useCart();
  const { favoriteCount, hydrated: favHydrated } = useFavorites();
  const displayCartCount = cartHydrated ? itemCount : 0;
  const displayFavCount = favHydrated ? favoriteCount : 0;
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  return (
    <header className={`fixed inset-x-0 top-0 z-40 border-b transition-colors duration-300 ${scrolled || pathname !== "/" || open ? "border-white/10 bg-ink/95 backdrop-blur-xl" : "border-transparent bg-transparent"}`}>
      <div className="mx-auto flex h-[4.5rem] max-w-[1600px] items-center justify-between gap-3 px-4 sm:gap-5 sm:px-5 md:h-20 md:px-12 lg:px-20">
        <Link href="/" aria-label="LUMEN home" className="shrink-0"><Logo className="w-24 sm:w-[6.5rem] md:w-28" /></Link>
        <nav aria-label="Main navigation" className="hidden flex-1 items-center justify-center gap-7 text-[11px] font-semibold uppercase tracking-[0.1em] lg:flex">
          {links.map(([label, href]) => <Link key={href} href={href} aria-current={pathname === href ? "page" : undefined} className={`relative py-3 transition-colors ${pathname === href ? "text-white after:absolute after:inset-x-0 after:bottom-0 after:h-px after:bg-white" : "text-white/70 hover:text-white"}`}>{label}</Link>)}
          <LumenRadio />
        </nav>
        <div className="flex items-center gap-3 sm:gap-4 md:gap-5">
          <LumenRadio variant="mobile" />
          <Link href="/wishlist" aria-label={`Wishlist, ${displayFavCount} ${displayFavCount === 1 ? "item" : "items"}`} className="relative">
            <HeartIcon />
            {displayFavCount > 0 && (
              <span className="absolute -right-2 -top-2 grid size-4 place-items-center rounded-full bg-white text-[9px] font-bold text-black">
                {displayFavCount}
              </span>
            )}
            <span className="sr-only">{`Wishlist, ${displayFavCount} ${displayFavCount === 1 ? "item" : "items"}`}</span>
          </Link>
          <Link href="/cart" aria-label={`Cart, ${displayCartCount} ${displayCartCount === 1 ? "item" : "items"}`} className="relative">
            <BagIcon />
            <span className="absolute -right-2 -top-2 grid size-4 place-items-center rounded-full bg-white text-[9px] font-bold text-black">
              {displayCartCount}
            </span>
            <span className="sr-only">{`Cart, ${displayCartCount} ${displayCartCount === 1 ? "item" : "items"}`}</span>
          </Link>
          <button type="button" className="ml-1 flex size-10 flex-col items-center justify-center gap-1.5 lg:hidden" aria-label={open ? "Close navigation menu" : "Open navigation menu"} aria-expanded={open} aria-controls="mobile-navigation" onClick={() => setOpen(!open)}><span className={`h-px w-5 bg-white transition-transform ${open ? "translate-y-[4px] rotate-45" : ""}`} /><span className={`h-px w-5 bg-white transition-transform ${open ? "-translate-y-[3px] -rotate-45" : ""}`} /></button>
        </div>
      </div>
      {open && <nav id="mobile-navigation" aria-label="Mobile navigation" className="flex flex-col gap-1 border-t border-white/10 px-5 pb-6 pt-3 lg:hidden">{links.map(([label, href]) => <Link key={href} href={href} aria-current={pathname === href ? "page" : undefined} onClick={() => setOpen(false)} className={`py-3 text-sm font-semibold uppercase tracking-[0.1em] ${pathname === href ? "text-white" : "text-white/65"}`}>{label}</Link>)}</nav>}
    </header>
  );
}
