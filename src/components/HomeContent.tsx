"use client";

import { Menu, Search } from "lucide-react";
import { BannerCarousel } from "@/components/BannerCarousel";
import { ServiceIconSlot } from "@/components/ServiceIconSlot";

interface HomeContentProps {
  config: Record<string, string>;
  services: {
    label: string;
    iconName: "car" | "planeTakeoff" | "planeLanding" | "clock";
    key: string;
  }[];
  banners: { key: string; imageUrl: string | null }[];
  offerings: string[];
  onSearchBarClick: () => void;
}

export function HomeContent({
  config,
  services,
  banners,
  offerings,
  onSearchBarClick,
}: HomeContentProps) {
  return (
    <div className="min-h-screen bg-white">
      <div className="mx-auto max-w-md px-4 pb-20 pt-6">
        {/* Header */}
        <header className="relative flex items-center justify-center py-4">
          <button
            type="button"
            className="absolute left-0 flex h-10 w-10 items-center justify-center rounded-lg border border-gray-200 bg-white shadow-sm"
            aria-label="Open menu"
          >
            <Menu className="h-5 w-5 text-black" strokeWidth={2} />
          </button>
          <h2 className="text-xl font-bold text-black">Chauffr</h2>
        </header>

        {/* Main Heading */}
        <h1 className="mt-10 text-[#086a7c] font-bold leading-tight tracking-tight">
          <span className="block text-2xl sm:text-3xl">
            Premium Chauffeur Service
          </span>
          <span className="block text-2xl sm:text-3xl">Tailored For You</span>
        </h1>

        {/* Content band: icons, search, banners */}
        <div className="mt-12 w-full">
          {/* Service Grid */}
          <div className="grid grid-cols-4 gap-3">
            {services.map(({ label, iconName, key }) => (
              <ServiceIconSlot
                key={key}
                imageUrl={config?.[key]}
                iconName={iconName}
                label={label}
              />
            ))}
          </div>

          {/* Search Input - clickable to trigger schedule transition */}
          <div className="mt-12 w-full">
            <label htmlFor="destination" className="sr-only">
              Where to
            </label>
            <button
              type="button"
              onClick={onSearchBarClick}
              className="relative w-full cursor-pointer rounded-xl border border-gray-200 bg-gray-100 py-4 pl-12 pr-4 text-left text-base font-medium text-gray-900 placeholder:font-bold placeholder:text-gray-600 focus:border-[#086a7c] focus:outline-none focus:ring-2 focus:ring-[#086a7c]/20"
            >
              <Search
                className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-500 animate-breath"
                strokeWidth={2}
              />
              <span className="text-gray-600">Where to, Waris?</span>
            </button>
          </div>

          {/* Banners */}
          <BannerCarousel banners={banners} />
        </div>

        {/* Footer - What we are offering */}
        <section className="mt-16">
          <h3 className="text-xl font-bold text-black sm:text-2xl">
            What we are offering
          </h3>
          <ul className="mt-4 list-inside list-disc space-y-2 text-gray-600 leading-relaxed">
            {offerings.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
