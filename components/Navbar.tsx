"use client";
import Link from "next/link";
import { useState } from "react";
import Logo from "./Logo";

const links = [["Men", "/men"], ["Women", "/women"], ["Accessories", "/accessories"], ["New Deals", "/new-deals"]];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const item = ([label, href]: string[]) => (
    <Link key={href} href={href} onClick={() => setOpen(false)} className="text-mist hover:text-white">{label}</Link>
  );
  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-ink/90 backdrop-blur">
      <div className="flex h-16 items-center justify-between gap-4 px-5">
        <Link href="/"><Logo className="w-28" /></Link>
        <nav className="hidden gap-8 text-sm md:flex">{links.map(item)}</nav>
        <div className="flex items-center gap-4 text-sm">
          <Link href="/search">Search</Link>
          <Link href="/wishlist" aria-label="Wishlist, 0 items">♡ 0</Link>
          <Link href="/cart">Cart 0</Link>
          <button className="md:hidden" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? "Close" : "Menu"}</button>
        </div>
      </div>
      {open && <nav className="flex flex-col gap-4 px-5 pb-5 md:hidden">{links.map(item)}</nav>}
    </header>
  );
}
