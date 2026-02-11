"use client";

import { useGoogleMaps } from "@/components/providers/GoogleMapsProvider";
import usePlacesAutocomplete from "use-places-autocomplete";
import { ArrowLeft, MapPin, Search } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { createClient } from "@/lib/supabase";

const CHIPS = [
  { id: "recents", label: "Recents", active: true },
  { id: "airports", label: "Airports", active: false },
  { id: "attractions", label: "Attractions", active: false },
  { id: "riyadh_metro", label: "Riyadh Metro", active: false },
];

export default function DestinationPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const bookingId = searchParams.get("bookingId");
  const inputRef = useRef<HTMLInputElement>(null);
  const [activeChip, setActiveChip] = useState("recents");
  const [saving, setSaving] = useState(false);

  const { isLoaded, loadError } = useGoogleMaps();

  const {
    ready,
    value,
    setValue,
    suggestions: { status, data },
    init,
    clearSuggestions,
  } = usePlacesAutocomplete({
    initOnMount: false,
    debounce: 300,
    requestOptions: {
      componentRestrictions: { country: "sa" },
    },
  });

  useEffect(() => {
    if (isLoaded && !loadError) {
      init();
    }
  }, [isLoaded, loadError, init]);

  const handleSelect = useCallback(
    async (placeId: string, formattedAddress: string, lat?: number, lng?: number) => {
      if (!bookingId) return;
      setSaving(true);
      try {
        const supabase = createClient();
        const { error } = await supabase
          .from("ride_bookings")
          .update({
            destination_place_id: placeId,
            destination_formatted_address: formattedAddress,
            destination_lat: lat ?? null,
            destination_lng: lng ?? null,
          })
          .eq("id", bookingId);
        if (error) throw error;
        router.push(`/booking/summary?bookingId=${bookingId}`);
      } catch (err) {
        console.error(err);
        setSaving(false);
      }
    },
    [bookingId, router]
  );

  const onSelectSuggestion = useCallback(
    async (suggestion: { place_id: string; description: string }) => {
      setValue(suggestion.description, false);
      clearSuggestions();
      if (typeof window !== "undefined" && window.google?.maps?.places) {
        const service = new window.google.maps.places.PlacesService(
          document.createElement("div")
        );
        service.getDetails(
          {
            placeId: suggestion.place_id,
            fields: ["formatted_address", "geometry"],
          },
          (place, status) => {
            if (status === window.google.maps.places.PlacesServiceStatus.OK && place) {
              const addr = place.formatted_address ?? suggestion.description;
              const lat = place.geometry?.location?.lat();
              const lng = place.geometry?.location?.lng();
              handleSelect(suggestion.place_id, addr, lat, lng);
            } else {
              handleSelect(suggestion.place_id, suggestion.description);
            }
          }
        );
      } else {
        handleSelect(suggestion.place_id, suggestion.description);
      }
    },
    [setValue, clearSuggestions, handleSelect]
  );

  const onSetOnMap = () => {
    router.push(
      `/booking/map-selection?type=destination&bookingId=${bookingId}&returnTo=summary`
    );
  };

  if (!bookingId) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-white p-4">
        <p className="text-center text-slate-600">Missing booking. Start from Schedule Your Ride.</p>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-white p-4">
        <p className="text-center text-red-600">Failed to load Google Maps</p>
      </div>
    );
  }

  if (!isLoaded) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-white">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#086a7c] border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <div className="mx-auto flex w-full max-w-md flex-1 flex-col px-4 pt-6">
        {/* Fixed Search Header: back button, search bar (14.4px radius), chips — top-aligned */}
        <header className="shrink-0">
          <div className="flex items-center gap-3 pb-3">
            <button
              type="button"
              onClick={() => router.back()}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[14.4px] border border-slate-200 bg-white shadow transition-opacity hover:opacity-90"
              aria-label="Back"
            >
              <ArrowLeft className="h-5 w-5 text-[#001C2E]" strokeWidth={2} />
            </button>
            <div className="relative flex-1">
              <Search
                className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400"
                strokeWidth={2}
              />
              <input
                ref={inputRef}
                type="text"
                value={value}
                onChange={(e) => setValue(e.target.value)}
                onBlur={() => setTimeout(clearSuggestions, 200)}
                placeholder="Where to?"
                disabled={!ready}
                className="w-full rounded-[14.4px] border border-slate-200 bg-white py-3.5 pl-12 pr-4 text-[#001C2E] shadow-sm placeholder:text-slate-400 focus:border-[#086a7c] focus:outline-none focus:ring-2 focus:ring-[#086a7c]/20"
              />
            </div>
          </div>
          <div className="scrollbar-hide -mx-4 flex overflow-x-auto px-4 pb-3">
            <div className="flex gap-2">
              {CHIPS.map((chip) => (
                <button
                  key={chip.id}
                  type="button"
                  onClick={() => setActiveChip(chip.id)}
                  className={`shrink-0 rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                    activeChip === chip.id
                      ? "bg-slate-200 text-[#001C2E] shadow-sm"
                      : "border border-slate-200 bg-slate-100 text-[#001C2E] shadow-sm"
                  }`}
                >
                  {chip.label}
                </button>
              ))}
            </div>
          </div>
        </header>

        {/* Scrollable results area — between chips and bottom button */}
        <div className="min-h-0 flex-1 overflow-y-auto">
          {status === "OK" &&
            data.map((suggestion) => (
              <button
                key={suggestion.place_id}
                type="button"
                onClick={() => onSelectSuggestion(suggestion)}
                disabled={saving}
                className="flex w-full items-start gap-3 border-b border-slate-100 px-1 py-4 text-left transition-colors hover:bg-slate-50 disabled:opacity-70"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[14.4px] bg-orange-100">
                  <MapPin className="h-5 w-5 text-orange-500" strokeWidth={2} />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="font-bold text-[#001C2E]">
                    {suggestion.structured_formatting?.main_text ?? suggestion.description}
                  </p>
                  <p className="mt-0.5 truncate text-sm text-slate-400">
                    {suggestion.structured_formatting?.secondary_text ?? ""}
                  </p>
                </div>
              </button>
            ))}
        </div>
      </div>

      {/* Set on Map button — fixed at bottom (~20px), white bg, 1px border, 14.4px radius */}
      <div className="mx-auto w-full max-w-md shrink-0 border-t border-slate-100 bg-white px-4 pb-5 pt-4">
        <button
          type="button"
          onClick={onSetOnMap}
          className="flex w-full items-center justify-center gap-2 rounded-[14.4px] border border-slate-300 bg-white py-4 shadow-sm transition-opacity hover:opacity-95"
        >
          <MapPin className="h-5 w-5 text-orange-500" strokeWidth={2} />
          <span className="font-medium text-[#001C2E]">Set on Map</span>
        </button>
      </div>
    </div>
  );
}
