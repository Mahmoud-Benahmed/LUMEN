import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ContactFaqAccordion, ContactForm } from "@/components/ContactClient";
import { CONTACT_CHANNELS, SUPPORT_HOURS } from "@/lib/contact";

export const metadata: Metadata = {
  title: "Contact | LUMEN",
  description:
    "Get in touch with LUMEN Customer Care for order support, product questions, and brand partnerships.",
};

function ChannelIcon({ id }: { id: string }) {
  if (id === "support") {
    return (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className="size-5">
        <path
          d="M4 12a8 8 0 0 1 16 0v5a2 2 0 0 1-2 2h-2v-6h4M4 13h4v6H6a2 2 0 0 1-2-2v-4Z"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  if (id === "general") {
    return (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className="size-5">
        <rect x="3" y="5" width="18" height="14" rx="2" stroke="currentColor" strokeWidth="1.5" />
        <path d="m4 7 8 6 8-6" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className="size-5">
      <path
        d="M16 11c1.66 0 3-1.57 3-3.5S17.66 4 16 4s-3 1.57-3 3.5 1.34 3.5 3 3.5ZM8 11c1.66 0 3-1.57 3-3.5S9.66 4 8 4 5 5.57 5 7.5 6.34 11 8 11ZM8 14c-2.67 0-5 1.57-5 3.5V20h10v-2.5c0-1.93-2.33-3.5-5-3.5Zm8 0c-.34 0-.67.03-1 .08 1.24.75 2 1.98 2 3.42V20h4v-2.5c0-1.93-2.33-3.5-5-3.5Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function ContactPage() {
  return (
    <div className="min-h-screen bg-ink text-white">
      {/* Hero Section */}
      <section className="relative isolate overflow-hidden border-b border-white/10 pt-28 md:pt-36">
        <div className="absolute inset-0 -z-20 opacity-20">
          <Image
            src="/images/trend-editorial.png"
            alt=""
            fill
            priority
            className="object-cover object-center"
            sizes="100vw"
          />
        </div>
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-ink/70 via-ink/85 to-ink" />

        <div className="mx-auto max-w-[1440px] px-5 pb-16 md:px-12 md:pb-24 lg:px-20">
          <p className="eyebrow">GET IN TOUCH — LUMEN CUSTOMER CARE</p>
          <h1 className="mt-4 font-display text-[clamp(2.75rem,12vw,7.5rem)] font-extrabold uppercase leading-[0.88] tracking-[-0.055em]">
            LET&apos;S TALK.
          </h1>
          <p className="mt-6 max-w-2xl text-sm leading-7 text-mist md:text-base">
            Whether you have a question about your order, our collections, or simply want to get in touch, we&apos;re here for you.
          </p>
        </div>
      </section>

      {/* Contact Information */}
      <section aria-labelledby="contact-channels-heading" className="mx-auto max-w-[1440px] px-5 py-14 md:px-12 md:py-20 lg:px-20">
        <h2 id="contact-channels-heading" className="sr-only">Contact channels</h2>
        <div className="grid gap-5 md:grid-cols-3">
          {CONTACT_CHANNELS.map((channel) => (
            <article
              key={channel.id}
              className="group flex flex-col justify-between gap-6 rounded-[1.5rem] border border-white/15 bg-graphite/40 p-6 transition duration-300 hover:border-white/45 hover:bg-graphite/70"
            >
              <div>
                <div className="inline-flex size-10 items-center justify-center rounded-full border border-white/20 text-white transition group-hover:border-white group-hover:bg-white group-hover:text-black">
                  <ChannelIcon id={channel.id} />
                </div>
                <h3 className="mt-5 font-display text-lg font-bold uppercase tracking-[-0.02em]">
                  {channel.title}
                </h3>
                <p className="mt-2 text-sm leading-6 text-mist">{channel.description}</p>
              </div>
              <p className="border-t border-white/10 pt-4 text-xs font-semibold tracking-wide text-white/85">
                {channel.contact}
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* Contact Form & Customer Service Hours */}
      <section className="mx-auto max-w-[1440px] px-5 pb-16 md:px-12 md:pb-24 lg:px-20">
        <div className="grid gap-12 lg:grid-cols-[1.35fr_0.65fr] lg:items-start lg:gap-16">
          <div>
            <p className="eyebrow">DIRECT MESSAGE</p>
            <h2 className="mt-3 font-display text-4xl font-extrabold uppercase leading-[0.95] tracking-[-0.04em] md:text-5xl">
              Send us a note
            </h2>
            <p className="mt-3 max-w-xl text-sm leading-6 text-mist">
              Fill out the form below and our team will get back to you. Including your order number helps us assist faster.
            </p>
            <div className="mt-8">
              <ContactForm />
            </div>
          </div>

          <aside className="rounded-[1.5rem] border border-white/15 bg-graphite/40 p-6 md:p-8">
            <p className="eyebrow">AVAILABILITY</p>
            <h2 className="mt-3 font-display text-2xl font-bold uppercase tracking-tight">
              Customer Service Hours
            </h2>
            <dl className="mt-6 divide-y divide-white/10 border-y border-white/10 text-sm">
              {SUPPORT_HOURS.map((entry) => (
                <div key={entry.label} className="flex items-center justify-between gap-4 py-4">
                  <dt className="text-white/80">{entry.label}</dt>
                  <dd className="text-right text-xs text-mist">{entry.value}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-5 text-xs leading-6 text-mist">
              Messages received outside support hours are answered in order of arrival.
            </p>
          </aside>
        </div>
      </section>

      {/* FAQ Section */}
      <section aria-labelledby="contact-faq-heading" className="mx-auto max-w-[1440px] px-5 pb-16 md:px-12 md:pb-24 lg:px-20">
        <div className="max-w-3xl">
          <p className="eyebrow">FREQUENTLY ASKED</p>
          <h2 id="contact-faq-heading" className="mt-3 font-display text-4xl font-extrabold uppercase leading-[0.95] tracking-[-0.04em] md:text-5xl">
            Common Questions
          </h2>
          <div className="mt-8">
            <ContactFaqAccordion />
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="border-t border-white/10">
        <div className="mx-auto flex max-w-[1440px] flex-col items-start justify-between gap-6 px-5 py-16 md:flex-row md:items-end md:px-12 md:py-24 lg:px-20">
          <div>
            <h2 className="max-w-2xl font-display text-4xl font-extrabold uppercase leading-[0.95] tracking-[-0.045em] md:text-6xl">
              GOOD STYLE STARTS WITH A CONVERSATION.
            </h2>
            <p className="mt-4 text-sm text-mist md:text-base">
              We look forward to hearing from you.
            </p>
          </div>
          <Link
            href="/women"
            className="inline-flex min-h-12 shrink-0 items-center gap-3 rounded-full bg-white px-7 text-xs font-bold uppercase tracking-[0.14em] text-black transition hover:bg-white/85"
          >
            Explore collections →
          </Link>
        </div>
      </section>
    </div>
  );
}
