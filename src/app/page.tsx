import { createClient } from "@/lib/supabase-server";
import { HomeAuthGate } from "@/components/HomeAuthGate";
import { HomeScheduleWrapper } from "@/components/HomeScheduleWrapper";

const SERVICE_KEYS = [
  "icon_city_ride",
  "icon_airport_pickup",
  "icon_airport_dropoff",
  "icon_by_the_hour",
] as const;

/** Plain data only (strings) — safe to pass to Client Component */
const services: { label: string; iconName: "car" | "planeTakeoff" | "planeLanding" | "clock"; key: (typeof SERVICE_KEYS)[number] }[] = [
  { label: "City Ride", iconName: "car", key: "icon_city_ride" },
  { label: "Airport Pickup", iconName: "planeTakeoff", key: "icon_airport_pickup" },
  { label: "Airport Drop-off", iconName: "planeLanding", key: "icon_airport_dropoff" },
  { label: "By the Hour", iconName: "clock", key: "icon_by_the_hour" },
];

const BANNER_KEYS = ["banner_1", "banner_2"] as const;

const offerings = [
  "Elite Comfort & Professionalism",
  "Precision-Picked for Business & Leisure",
  "Seamless, Stress-Free Experience",
];

export default async function Home() {
  let config: Record<string, string> = {};

  try {
    const supabase = await createClient();
    if (supabase) {
      const { data: configRows, error } = await supabase
        .from("site_config")
        .select("key, image_url")
        .in("key", [...SERVICE_KEYS, ...BANNER_KEYS]);

      const rows = Array.isArray(configRows) ? configRows : [];
      if (!error) {
        rows.forEach((row: { key?: string; image_url?: string | null }) => {
          if (row?.key != null && row?.image_url) config[row.key] = row.image_url;
        });
      }
    }
  } catch {
    config = {};
  }

  // Safe arrays for mapping — never call .map on undefined (fallback to Lucide icons when config is empty)
  const servicesList = Array.isArray(services) ? services : [];
  const bannersList = BANNER_KEYS.map((key) => ({
    key,
    imageUrl: config?.[key] ?? null,
  }));
  const offeringsList = Array.isArray(offerings) ? offerings : [];

  return (
    <HomeAuthGate>
      <HomeScheduleWrapper
        config={config}
        services={servicesList}
        banners={bannersList}
        offerings={offeringsList}
      />
    </HomeAuthGate>
  );
}
