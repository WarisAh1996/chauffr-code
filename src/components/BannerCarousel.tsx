"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { PromoBanner } from "./PromoBanner";

/** Banner carousel with snap scroll and pagination dots */
export function BannerCarousel({
  banners,
}: {
  banners: { imageUrl?: string | null; key: string }[];
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const scrollRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const updateActiveIndex = useCallback(() => {
    const container = containerRef.current;
    if (!container || banners.length === 0) return;
    const scrollLeft = container.scrollLeft;
    const itemWidth = container.offsetWidth;
    const index = Math.round(scrollLeft / itemWidth);
    setActiveIndex(Math.min(index, banners.length - 1));
  }, [banners.length]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    container.addEventListener("scroll", updateActiveIndex);
    return () => container.removeEventListener("scroll", updateActiveIndex);
  }, [updateActiveIndex]);

  const scrollToIndex = (index: number) => {
    const container = containerRef.current;
    if (!container) return;
    const itemWidth = container.offsetWidth;
    container.scrollTo({ left: index * itemWidth, behavior: "smooth" });
    setActiveIndex(index);
  };

  if (banners.length === 0) return null;

  return (
    <section className="mt-12 w-full">
      <div
        ref={scrollRef}
        className="overflow-x-auto snap-x snap-mandatory scrollbar-hide [-webkit-overflow-scrolling:touch]"
      >
        <div
          ref={containerRef}
          className="flex gap-4"
        >
          {banners.map((banner) => (
            <div
              key={banner.key}
              className="min-w-full max-w-full flex-shrink-0 snap-center"
            >
              <PromoBanner imageUrl={banner.imageUrl} />
            </div>
          ))}
        </div>
      </div>
      {/* Pagination dots — active: white, inactive: semi-transparent */}
      <div className="mt-4 flex justify-center gap-2">
        {banners.map((_, index) => (
          <button
            key={index}
            type="button"
            onClick={() => scrollToIndex(index)}
            className={`h-2 w-2 rounded-full transition-colors ${
              index === activeIndex ? "bg-white" : "bg-white/30"
            }`}
            aria-label={`Go to banner ${index + 1}`}
          />
        ))}
      </div>
    </section>
  );
}
