"use client";

import { useLoadScript } from "@react-google-maps/api";
import { createContext, useContext, useMemo, type ReactNode } from "react";

/** Single instance of useLoadScript — prevents "Multiple API instances" error. Child components must use useGoogleMaps() and only access window.google when isLoaded is true. */
type GoogleMapsContextValue = {
  isLoaded: boolean;
  loadError: Error | undefined;
};

const GoogleMapsContext = createContext<GoogleMapsContextValue | null>(null);

const GOOGLE_MAPS_LIBRARIES: ("places")[] = ["places"];

export function GoogleMapsProvider({ children }: { children: ReactNode }) {
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY ?? "";

  const { isLoaded, loadError } = useLoadScript({
    googleMapsApiKey: apiKey,
    libraries: GOOGLE_MAPS_LIBRARIES,
  });

  const value = useMemo<GoogleMapsContextValue>(
    () => ({
      isLoaded,
      loadError: loadError ?? undefined,
    }),
    [isLoaded, loadError]
  );

  return (
    <GoogleMapsContext.Provider value={value}>
      {children}
    </GoogleMapsContext.Provider>
  );
}

export function useGoogleMaps(): GoogleMapsContextValue {
  const ctx = useContext(GoogleMapsContext);
  if (!ctx) {
    throw new Error("useGoogleMaps must be used within GoogleMapsProvider");
  }
  return ctx;
}
