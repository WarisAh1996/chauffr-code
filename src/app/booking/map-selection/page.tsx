"use client";

import { useGoogleMaps } from "@/components/providers/GoogleMapsProvider";
import { ArrowLeft, MapPin, Search } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { createClient } from "@/lib/supabase";

const RIYADH_DEFAULT = { lat: 24.7136, lng: 46.6753 };
const ORANGE_PIN = "#FF9F00";

export default function MapSelectionPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const type = (searchParams.get("type") ?? "destination") as "pickup" | "destination";
  const bookingId = searchParams.get("bookingId");
  const returnTo = searchParams.get("returnTo") ?? "summary";

  const [initialMapCenter, setInitialMapCenter] = useState<{ lat: number; lng: number } | null>(null);
  const [center, setCenter] = useState<{ lat: number; lng: number } | null>(null);
  const [address, setAddress] = useState<string>("");
  const [saving, setSaving] = useState(false);
  const [geocodeLoading, setGeocodeLoading] = useState(false);

  const { isLoaded, loadError } = useGoogleMaps();

  const title = type === "pickup" ? "Pickup Location" : "Destination Location";

  const reverseGeocode = useCallback((lat: number, lng: number) => {
    if (typeof window === "undefined" || !window.google?.maps) return;
    setGeocodeLoading(true);
    const geocoder = new window.google.maps.Geocoder();
    geocoder.geocode({ location: { lat, lng } }, (results, status) => {
      setGeocodeLoading(false);
      if (status === "OK" && results?.[0]) {
        setAddress(results[0].formatted_address ?? "");
      } else {
        setAddress(`${lat.toFixed(6)}, ${lng.toFixed(6)}`);
      }
    });
  }, []);

  const handleCenterChange = useCallback((lat: number, lng: number) => {
    setCenter({ lat, lng });
    reverseGeocode(lat, lng);
  }, [reverseGeocode]);

  useEffect(() => {
    if (!isLoaded || !bookingId) return;
    if (!navigator.geolocation) {
      setInitialMapCenter(RIYADH_DEFAULT);
      setCenter(RIYADH_DEFAULT);
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coords = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        setInitialMapCenter(coords);
        setCenter(coords);
      },
      () => {
        setInitialMapCenter(RIYADH_DEFAULT);
        setCenter(RIYADH_DEFAULT);
      }
    );
  }, [isLoaded, bookingId]);

  const handleConfirm = useCallback(async () => {
    if (!center || !bookingId) return;
    setSaving(true);
    try {
      const supabase = createClient();
      const updatePayload = type === "pickup" 
        ? { pickup_formatted_address: address || null, pickup_lat: center.lat, pickup_lng: center.lng }
        : { destination_formatted_address: address || null, destination_lat: center.lat, destination_lng: center.lng };
      
      const { error } = await supabase.from("ride_bookings").update(updatePayload).eq("id", bookingId);
      if (error) throw error;
      
      router.push(returnTo === "destination" ? `/booking/destination?bookingId=${bookingId}` : `/booking/summary?bookingId=${bookingId}`);
    } catch (err) {
      console.error(err);
      setSaving(false);
    }
  }, [center, address, bookingId, type, returnTo, router]);

  if (!bookingId) return <div className="flex h-full items-center justify-center bg-white"><p>Missing booking ID</p></div>;
  if (loadError) return <div className="flex h-full items-center justify-center bg-white"><p className="text-red-600">Maps Load Error</p></div>;
  if (!isLoaded || !initialMapCenter) return <div className="flex h-full items-center justify-center bg-white"><div className="h-8 w-8 animate-spin rounded-full border-2 border-[#086a7c] border-t-transparent" /></div>;

  return (
    <div className="relative h-screen w-full overflow-hidden">
      <div className="absolute inset-0 overflow-hidden bg-white">
      {/* Map Container */}
      <div className="absolute inset-0 z-0">
        <MapWithFixedPin
          initialCenter={initialMapCenter}
          onCenterChange={handleCenterChange}
          pinColor={ORANGE_PIN}
        />
      </div>

      {/* Back Button — absolute, z-index above map */}
      <div className="absolute left-4 top-4 z-20">
        <button
          onClick={() => router.back()}
          className="flex h-10 w-10 items-center justify-center rounded-[14.4px] border border-slate-200 bg-white shadow-sm hover:bg-slate-50"
        >
          <ArrowLeft className="h-5 w-5 text-[#001C2E]" strokeWidth={2} />
        </button>
      </div>

      {/* Bottom Sheet — absolute, z-index above map */}
      <div className="absolute bottom-0 left-0 right-0 z-20 w-full rounded-t-[24px] bg-white p-6 shadow-[0_-4px_20px_rgba(0,0,0,0.08)]">
        <h2 className="mb-4 text-base font-bold text-[#001C2E]">{title}</h2>
        <div className="mb-4 flex items-center gap-3 rounded-[14.4px] border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[14.4px] bg-orange-50">
            <MapPin className="h-5 w-5 text-[#FF9F00]" />
          </div>
          <p className="flex-1 truncate text-sm text-[#001C2E]">
            {geocodeLoading ? "Locating..." : address || "Dragging map..."}
          </p>
          <button onClick={() => router.push(`/booking/destination?bookingId=${bookingId}`)} className="p-2">
            <Search className="h-5 w-5 text-slate-400" />
          </button>
        </div>
        <button
          onClick={handleConfirm}
          disabled={saving}
          className="w-full rounded-[14.4px] bg-gradient-to-r from-[#01446B] to-[#001C2E] py-4 font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-50"
        >
          {saving ? "Updating..." : "Confirm Location"}
        </button>
      </div>
    </div>
    </div>
  );
}

function MapWithFixedPin({ initialCenter, onCenterChange, pinColor }: any) {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<google.maps.Map | null>(null);

  useEffect(() => {
    if (!mapRef.current || !window.google) return;
    const map = new window.google.maps.Map(mapRef.current, {
      center: initialCenter,
      zoom: 16,
      disableDefaultUI: true,
      zoomControl: true,
      gestureHandling: "greedy",
    });
    mapInstanceRef.current = map;

    // Force map to recalculate size from parent pixels, not window
    const triggerResize = () => {
      if (window.google?.maps?.event && map) {
        window.google.maps.event.trigger(map, "resize");
      }
    };
    triggerResize();
    // Also trigger after a short delay (map may not have dimensions yet)
    const t = setTimeout(triggerResize, 100);

    const listener = map.addListener("idle", () => {
      const c = map.getCenter();
      if (c) onCenterChange(c.lat(), c.lng());
    });
    return () => {
      clearTimeout(t);
      listener.remove();
    };
  }, [initialCenter, onCenterChange]);

  return (
    <div className="relative h-full w-full">
      <div ref={mapRef} className="map-container-cage h-full w-full" />
      <div className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-full" style={{ marginTop: -5 }}>
        <svg width="40" height="40" viewBox="0 0 24 24" fill={pinColor} className="drop-shadow-lg">
          <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z" />
        </svg>
      </div>
    </div>
  );
}