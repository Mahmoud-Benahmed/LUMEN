"use client";

import { useCallback, useRef, useState } from "react";
import Image from "next/image";

function ChevronIcon({ direction }: { direction: "left" | "right" }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="size-4">
      <path
        d={direction === "left" ? "m12.5 5-5 5 5 5" : "m7.5 5 5 5-5 5"}
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function ProductGallery({
  images,
  productName,
  isNew,
  discount,
}: {
  images: { src: string; alt: string }[];
  productName: string;
  isNew: boolean;
  discount: number;
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const touchStartX = useRef<number | null>(null);
  const hasMultiple = images.length > 1;

  const prevImage = useCallback(() => {
    setActiveIndex((prev) => (prev - 1 + images.length) % images.length);
  }, [images.length]);

  const nextImage = useCallback(() => {
    setActiveIndex((prev) => (prev + 1) % images.length);
  }, [images.length]);

  const handleTouchStart = (event: React.TouchEvent<HTMLDivElement>) => {
    if (!hasMultiple) return;
    touchStartX.current = event.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (event: React.TouchEvent<HTMLDivElement>) => {
    if (!hasMultiple || touchStartX.current === null) return;
    const endX = event.changedTouches[0]?.clientX ?? touchStartX.current;
    const delta = endX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(delta) < 36) return;
    if (delta < 0) nextImage();
    else prevImage();
  };

  return (
    <div className="space-y-4">
      <div
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className="relative aspect-[3/4] overflow-hidden rounded-[1.5rem] bg-graphite"
      >
        {images.map((image, index) => (
          <Image
            key={image.src}
            src={image.src}
            alt={image.alt || productName}
            fill
            priority={index === 0}
            className={`object-cover object-[50%_14%] transition-opacity duration-500 ${
              index === activeIndex ? "opacity-100" : "pointer-events-none opacity-0"
            }`}
            sizes="(max-width: 768px) 100vw, 50vw"
          />
        ))}

        <div className="pointer-events-none absolute left-4 top-4 z-10 flex gap-2">
          {isNew && <span className="bg-white px-3 py-1 text-[10px] font-bold tracking-[0.14em] text-black">NEW</span>}
          {discount > 0 && (
            <span className="bg-white px-3 py-1 text-[10px] font-bold tracking-[0.14em] text-black">-{discount}%</span>
          )}
        </div>

        {hasMultiple && (
          <>
            <button
              type="button"
              onClick={prevImage}
              aria-label="Previous image"
              className="absolute left-3 top-1/2 z-10 grid size-9 -translate-y-1/2 place-items-center rounded-full border border-white/25 bg-black/45 text-white backdrop-blur-md transition hover:border-white hover:bg-white hover:text-black"
            >
              <ChevronIcon direction="left" />
            </button>
            <button
              type="button"
              onClick={nextImage}
              aria-label="Next image"
              className="absolute right-3 top-1/2 z-10 grid size-9 -translate-y-1/2 place-items-center rounded-full border border-white/25 bg-black/45 text-white backdrop-blur-md transition hover:border-white hover:bg-white hover:text-black"
            >
              <ChevronIcon direction="right" />
            </button>
          </>
        )}
      </div>

      {hasMultiple && (
        <div
          className={`grid gap-3 ${images.length === 2 ? "grid-cols-2" : "grid-cols-3"}`}
          role="tablist"
          aria-label={`${productName} gallery thumbnails`}
        >
          {images.map((image, index) => {
            const active = index === activeIndex;
            return (
              <button
                key={image.src}
                type="button"
                role="tab"
                aria-selected={active}
                aria-label={`View pose ${index + 1} of ${productName}`}
                onClick={() => setActiveIndex(index)}
                className={`relative aspect-[3/4] overflow-hidden rounded-xl border bg-graphite transition ${
                  active ? "border-white ring-1 ring-white" : "border-white/15 opacity-65 hover:opacity-100"
                }`}
              >
                <Image
                  src={image.src}
                  alt={image.alt || `${productName} pose ${index + 1}`}
                  fill
                  className="object-cover object-[50%_14%]"
                  sizes="150px"
                />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
