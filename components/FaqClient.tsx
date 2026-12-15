"use client";

import { useMemo, useState } from "react";
import { FAQ_CATEGORIES, type FaqCategoryId } from "@/lib/faq";

function HighlightText({ text, query }: { text: string; query: string }) {
  const trimmed = query.trim();
  if (!trimmed) return <>{text}</>;
  const escaped = trimmed.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const regex = new RegExp(`(${escaped})`, "gi");
  const parts = text.split(regex);

  return (
    <>
      {parts.map((part, index) =>
        index % 2 === 1 ? (
          <mark key={index} className="rounded-[2px] bg-white px-1 text-black">
            {part}
          </mark>
        ) : (
          <span key={index}>{part}</span>
        ),
      )}
    </>
  );
}

function HangerDecorIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className="size-6">
      <path
        d="M12 7a2 2 0 1 0-2-2m2 2v2.5l8.2 5.1A1.5 1.5 0 0 1 19.4 17H4.6a1.5 1.5 0 0 1-.8-2.4L12 9.5Z"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function BoxDecorIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className="size-5">
      <path
        d="M12 3 4 7.5v9L12 21l8-4.5v-9L12 3Zm0 0v9m8-4.5-8 4.5-8-4.5"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function FaqClient() {
  const [selectedCategory, setSelectedCategory] = useState<FaqCategoryId | "all">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [openByCategory, setOpenByCategory] = useState<Partial<Record<FaqCategoryId, string | null>>>({
    "orders-payments": "op-1",
  });

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const visibleCategories = useMemo(() => {
    const base =
      selectedCategory === "all"
        ? FAQ_CATEGORIES
        : FAQ_CATEGORIES.filter((cat) => cat.id === selectedCategory);

    if (!normalizedQuery) return base;

    return base
      .map((cat) => ({
        ...cat,
        items: cat.items.filter(
          (item) =>
            item.question.toLowerCase().includes(normalizedQuery) ||
            item.answer.toLowerCase().includes(normalizedQuery),
        ),
      }))
      .filter((cat) => cat.items.length > 0);
  }, [selectedCategory, normalizedQuery]);

  const totalMatches = useMemo(
    () => visibleCategories.reduce((sum, cat) => sum + cat.items.length, 0),
    [visibleCategories],
  );

  const toggleItem = (categoryId: FaqCategoryId, itemId: string) => {
    setOpenByCategory((prev) => ({
      ...prev,
      [categoryId]: prev[categoryId] === itemId ? null : itemId,
    }));
  };

  return (
    <div className="relative">
      {/* Subtle decorative corner icons */}
      <div aria-hidden="true" className="lumen-float pointer-events-none absolute -top-2 right-2 hidden text-white/15 md:block">
        <HangerDecorIcon />
      </div>
      <div aria-hidden="true" className="lumen-float pointer-events-none absolute bottom-4 left-0 hidden text-white/15 md:block">
        <BoxDecorIcon />
      </div>

      {/* Search & Category Controls */}
      <div className="space-y-6 border-b border-white/15 pb-8">
        <div className="relative max-w-xl">
          <label htmlFor="faq-search" className="sr-only">
            Search frequently asked questions
          </label>
          <input
            id="faq-search"
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search questions (e.g. delivery, payment, size, order)..."
            className="min-h-12 w-full rounded-full border border-white/20 bg-ink px-5 pr-24 text-sm text-white placeholder:text-mist focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full border border-white/20 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-white/80 transition hover:border-white hover:bg-white hover:text-black"
            >
              Clear
            </button>
          )}
        </div>

        <nav aria-label="FAQ categories" className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSelectedCategory("all")}
            aria-pressed={selectedCategory === "all"}
            className={`rounded-full border px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.12em] transition ${
              selectedCategory === "all"
                ? "border-white bg-white text-black"
                : "border-white/20 text-white/75 hover:border-white/60 hover:text-white"
            }`}
          >
            All Categories
          </button>
          {FAQ_CATEGORIES.map((category) => {
            const active = selectedCategory === category.id;
            return (
              <button
                key={category.id}
                type="button"
                onClick={() => setSelectedCategory(category.id)}
                aria-pressed={active}
                className={`rounded-full border px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.12em] transition ${
                  active
                    ? "border-white bg-white text-black"
                    : "border-white/20 text-white/75 hover:border-white/60 hover:text-white"
                }`}
              >
                {category.label}
              </button>
            );
          })}
        </nav>

        {normalizedQuery && (
          <p aria-live="polite" className="text-xs text-mist">
            {totalMatches} {totalMatches === 1 ? "result" : "results"} for &ldquo;{searchQuery.trim()}&rdquo;
          </p>
        )}
      </div>

      {/* FAQ Accordions */}
      {visibleCategories.length === 0 ? (
        <div className="my-14 flex min-h-56 flex-col items-center justify-center rounded-[1.5rem] border border-white/15 bg-graphite/30 px-6 text-center">
          <h2 className="font-display text-3xl font-bold uppercase tracking-tight">No matching questions</h2>
          <p className="mt-3 max-w-md text-sm leading-6 text-mist">
            Try a different keyword or switch back to all categories.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery("");
              setSelectedCategory("all");
            }}
            className="mt-6 rounded-full bg-white px-6 py-2.5 text-xs font-bold uppercase tracking-[0.12em] text-black transition hover:bg-white/85"
          >
            Reset search
          </button>
        </div>
      ) : (
        <div className="divide-y divide-white/15">
          {visibleCategories.map((category) => {
            const openId = openByCategory[category.id] ?? null;
            return (
              <section key={category.id} aria-labelledby={`cat-${category.id}`} className="py-10 md:py-14">
                <div className="grid gap-8 lg:grid-cols-[0.36fr_0.64fr] lg:gap-14">
                  <div>
                    <p className="eyebrow">{category.eyebrow}</p>
                    <h2
                      id={`cat-${category.id}`}
                      className="mt-3 font-display text-2xl font-extrabold uppercase tracking-[-0.03em] md:text-3xl"
                    >
                      {category.label}
                    </h2>
                  </div>

                  <div className="divide-y divide-white/15 border-y border-white/15">
                    {category.items.map((item) => {
                      const isOpen = Boolean(normalizedQuery) || openId === item.id;
                      return (
                        <div key={item.id}>
                          <button
                            type="button"
                            id={`faq-btn-${item.id}`}
                            aria-expanded={isOpen}
                            aria-controls={`faq-content-${item.id}`}
                            onClick={() => toggleItem(category.id, item.id)}
                            className="flex w-full items-center justify-between gap-4 py-5 text-left transition hover:text-white/80"
                          >
                            <span className="text-sm font-semibold md:text-base">
                              <HighlightText text={item.question} query={searchQuery} />
                            </span>
                            <span
                              aria-hidden="true"
                              className="grid size-7 shrink-0 place-items-center rounded-full border border-white/20 text-xs font-semibold"
                            >
                              {isOpen ? "−" : "+"}
                            </span>
                          </button>
                          <div
                            id={`faq-content-${item.id}`}
                            role="region"
                            aria-labelledby={`faq-btn-${item.id}`}
                            className={`grid transition-[grid-template-rows,opacity] duration-300 ${
                              isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                            }`}
                          >
                            <div className="overflow-hidden">
                              <p className="pb-5 pr-8 text-sm leading-7 text-mist">
                                <HighlightText text={item.answer} query={searchQuery} />
                              </p>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
