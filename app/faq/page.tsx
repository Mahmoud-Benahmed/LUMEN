import type { Metadata } from "next";
import Link from "next/link";
import FaqClient from "@/components/FaqClient";

export const metadata: Metadata = {
  title: "FAQ | LUMEN",
  description:
    "Frequently asked questions about LUMEN orders, payments, shipping, returns, sizing, and customer support.",
};

function BagCornerIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className="size-6">
      <path d="M5 8h14l1 12H4L5 8Z" stroke="currentColor" strokeWidth="1.25" strokeLinejoin="round" />
      <path d="M9 9V6a3 3 0 0 1 6 0v3" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" />
    </svg>
  );
}

function SparkleCornerIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className="size-5">
      <path
        d="M12 3l1.6 5.4L19 10l-5.4 1.6L12 17l-1.6-5.4L5 10l5.4-1.6L12 3Z"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function QuestionCornerIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className="size-5">
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.25" />
      <path
        d="M9.75 9.5a2.25 2.25 0 1 1 3.3 2c-.65.36-1.05.92-1.05 1.65V14"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinecap="round"
      />
      <circle cx="12" cy="17" r="0.75" fill="currentColor" />
    </svg>
  );
}

function HeadsetCornerIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className="size-5">
      <path
        d="M4 12a8 8 0 0 1 16 0v5a2 2 0 0 1-2 2h-2v-6h4M4 13h4v6H6a2 2 0 0 1-2-2v-4Z"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function FaqPage() {
  return (
    <div className="min-h-screen bg-ink text-white">
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-white/10 pt-28 md:pt-36">
        <div aria-hidden="true" className="lumen-float pointer-events-none absolute right-6 top-28 text-white/15 md:right-14 md:top-36">
          <BagCornerIcon />
        </div>
        <div aria-hidden="true" className="pointer-events-none absolute bottom-8 right-10 hidden text-white/15 md:block">
          <SparkleCornerIcon />
        </div>
        <div aria-hidden="true" className="pointer-events-none absolute left-6 top-28 hidden text-white/10 lg:block">
          <QuestionCornerIcon />
        </div>

        <div className="mx-auto max-w-[1440px] px-5 pb-16 md:px-12 md:pb-24 lg:px-20">
          <p className="eyebrow">LUMEN CUSTOMER CARE</p>
          <h1 className="mt-4 font-display text-[clamp(2.6rem,11.5vw,7.5rem)] font-extrabold uppercase leading-[0.88] tracking-[-0.055em]">
            GOT QUESTIONS?
          </h1>
          <p className="mt-6 max-w-2xl text-sm leading-7 text-mist md:text-base">
            Everything you need to know about shopping with LUMEN. Find answers to our most frequently asked questions.
          </p>
        </div>
      </section>

      {/* Interactive FAQ Content */}
      <section className="mx-auto max-w-[1440px] px-5 py-12 md:px-12 md:py-16 lg:px-20">
        <FaqClient />
      </section>

      {/* Contact Support CTA */}
      <section className="relative border-t border-white/10">
        <div aria-hidden="true" className="pointer-events-none absolute right-8 top-8 hidden text-white/15 md:block">
          <HeadsetCornerIcon />
        </div>
        <div className="mx-auto flex max-w-[1440px] flex-col items-start justify-between gap-8 px-5 py-16 md:flex-row md:items-end md:px-12 md:py-24 lg:px-20">
          <div>
            <p className="eyebrow">NEED MORE HELP?</p>
            <h2 className="mt-3 font-display text-4xl font-extrabold uppercase leading-[0.95] tracking-[-0.045em] md:text-6xl">
              STILL HAVE QUESTIONS?
            </h2>
            <p className="mt-4 text-sm text-mist md:text-base">
              We&apos;re always happy to help. Get in touch with our team.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/contact"
              className="inline-flex min-h-12 items-center justify-center rounded-full bg-white px-7 text-xs font-bold uppercase tracking-[0.14em] text-black transition hover:bg-white/85"
            >
              CONTACT US
            </Link>
            <Link
              href="/women"
              className="inline-flex min-h-12 items-center justify-center rounded-full border border-white/25 px-7 text-xs font-bold uppercase tracking-[0.14em] text-white transition hover:border-white hover:bg-white hover:text-black"
            >
              EXPLORE COLLECTIONS
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
