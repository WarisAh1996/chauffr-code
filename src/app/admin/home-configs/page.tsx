"use client";

/**
 * Home Page Configs: upload images to Supabase and update site_config.
 * Requires: storage bucket "app-assets" (public), table "site_config" with columns: key (text PK), image_url (text).
 */
import { createClient } from "@/lib/supabase";
import { useCallback, useEffect, useRef, useState } from "react";
import { ImagePlus, Loader2 } from "lucide-react";

const BUCKET = "app-assets";

const ALLOWED_TYPES = ["image/png", "image/jpeg", "image/webp", "image/svg+xml"] as const;
const MAX_ICON_BYTES = 1024 * 1024; // 1MB
const MAX_BANNER_BYTES = 2 * 1024 * 1024; // 2MB

/** Fixed storage paths: icons/{slug}.{ext}, banners/{slug}.{ext} inside app-assets bucket */
const KEY_TO_STORAGE_SLUG: Record<string, string> = {
  icon_city_ride: "city-ride",
  icon_airport_pickup: "airport-pickup",
  icon_airport_dropoff: "airport-dropoff",
  icon_by_the_hour: "by-the-hour",
  banner_1: "banner1",
  banner_2: "banner2",
};

const SERVICE_SLOTS = [
  { key: "icon_city_ride", label: "City Ride" },
  { key: "icon_airport_pickup", label: "Airport Pickup" },
  { key: "icon_airport_dropoff", label: "Airport Drop-off" },
  { key: "icon_by_the_hour", label: "By the Hour" },
] as const;

const BANNER_SLOTS = [
  { key: "banner_1", label: "Banner 1" },
  { key: "banner_2", label: "Banner 2" },
] as const;

type ConfigKey =
  | (typeof SERVICE_SLOTS)[number]["key"]
  | (typeof BANNER_SLOTS)[number]["key"];

export default function HomeConfigsPage() {
  const [config, setConfig] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [uploadingKey, setUploadingKey] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [showSuccessToast, setShowSuccessToast] = useState(false);
  const fileInputRefs = useRef<Record<string, HTMLInputElement | null>>({});

  const fetchConfig = useCallback(async () => {
    const supabase = createClient();
    const keys = [
      ...SERVICE_SLOTS.map((s) => s.key),
      ...BANNER_SLOTS.map((b) => b.key),
    ];
    const { data, error } = await supabase
      .from("site_config")
      .select("key, image_url")
      .in("key", keys);

    if (error) {
      console.error("Failed to fetch site_config:", error);
      setConfig({});
      return;
    }
    const map: Record<string, string> = {};
    (data ?? []).forEach((row: { key: string; image_url: string | null }) => {
      if (row.image_url) map[row.key] = row.image_url;
    });
    setConfig(map);
  }, []);

  useEffect(() => {
    setLoading(true);
    fetchConfig().finally(() => setLoading(false));
  }, [fetchConfig]);

  const getStoragePath = (key: ConfigKey, file: File) => {
    const slug = KEY_TO_STORAGE_SLUG[key];
    const ext = file.name.split(".").pop()?.toLowerCase() || "jpg";
    if (key.startsWith("icon_")) return `icons/${slug}.${ext}`;
    return `banners/${slug}.${ext}`;
  };

  const validateFile = (
    file: File,
    key: ConfigKey
  ): { valid: true } | { valid: false; message: string } => {
    if (!ALLOWED_TYPES.includes(file.type as (typeof ALLOWED_TYPES)[number])) {
      return {
        valid: false,
        message: "Only PNG, JPEG, WebP, and SVG are allowed.",
      };
    }
    const isIcon = key.startsWith("icon_");
    const maxBytes = isIcon ? MAX_ICON_BYTES : MAX_BANNER_BYTES;
    const maxLabel = isIcon ? "1MB" : "2MB";
    if (file.size > maxBytes) {
      return {
        valid: false,
        message: `${isIcon ? "Service icons" : "Banners"} must be under ${maxLabel}.`,
      };
    }
    return { valid: true };
  };

  const handleFileSelect = async (key: ConfigKey, file: File | null) => {
    if (!file) return;
    const validation = validateFile(file, key);
    if (!validation.valid) {
      setUploadError(validation.message);
      return;
    }
    setUploadingKey(key);
    setUploadError(null);
    const supabase = createClient();
    const path = getStoragePath(key, file);

    try {
      const { error: uploadErr } = await supabase.storage
        .from(BUCKET)
        .upload(path, file, { upsert: true });

      if (uploadErr) {
        setUploadError(uploadErr.message);
        return;
      }

      const {
        data: { publicUrl },
      } = supabase.storage.from(BUCKET).getPublicUrl(path);

      const { error: upsertErr } = await supabase
        .from("site_config")
        .upsert({ key, image_url: publicUrl }, { onConflict: "key" });

      if (upsertErr) {
        setUploadError(upsertErr.message);
        return;
      }
      await fetchConfig();
      setUploadError(null);
      setShowSuccessToast(true);
      setTimeout(() => setShowSuccessToast(false), 3000);
    } finally {
      setUploadingKey(null);
    }
  };

  const triggerFileInput = (key: ConfigKey) => {
    fileInputRefs.current[key]?.click();
  };

  return (
    <div className="px-6 py-8">
      <div className="mx-auto max-w-4xl">
        <header className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900">
            Home Page Configs
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Upload images to update the app. They are stored in Supabase and
            reflected in site_config.
          </p>
        </header>

        {uploadError && (
          <div className="mb-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {uploadError}
          </div>
        )}

        {showSuccessToast && (
          <div
            role="status"
            className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm font-medium text-green-800 shadow-lg"
          >
            Success
          </div>
        )}

        {loading ? (
          <div className="text-center text-gray-500">Loading config…</div>
        ) : (
          <>
            <section className="mb-10">
              <h2 className="mb-4 text-lg font-semibold text-gray-900">
                Service Icons (4 slots)
              </h2>
              <p className="mb-4 text-sm text-gray-500">
                For SVGs, ensure they are pre-sanitized (no internal scripts)
                and have a defined viewBox for consistent scaling.
              </p>
              <div className="grid grid-cols-2 gap-6 sm:grid-cols-4">
                {SERVICE_SLOTS.map(({ key, label }) => (
                  <SlotCard
                    key={key}
                    configKey={key}
                    label={label}
                    imageUrl={config[key]}
                    type="icon"
                    isUploading={uploadingKey === key}
                    onTriggerUpload={triggerFileInput}
                    onFileSelect={handleFileSelect}
                    fileInputRef={(el) => {
                      fileInputRefs.current[key] = el;
                    }}
                  />
                ))}
              </div>
            </section>

            <section>
              <h2 className="mb-4 text-lg font-semibold text-gray-900">
                Banners (2 slots)
              </h2>
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                {BANNER_SLOTS.map(({ key, label }) => (
                  <SlotCard
                    key={key}
                    configKey={key}
                    label={label}
                    imageUrl={config[key]}
                    type="banner"
                    isUploading={uploadingKey === key}
                    onTriggerUpload={triggerFileInput}
                    onFileSelect={handleFileSelect}
                    fileInputRef={(el) => {
                      fileInputRefs.current[key] = el;
                    }}
                  />
                ))}
              </div>
            </section>
          </>
        )}
      </div>
    </div>
  );
}

function SlotCard({
  configKey,
  label,
  imageUrl,
  type,
  isUploading,
  onTriggerUpload,
  onFileSelect,
  fileInputRef,
}: {
  configKey: ConfigKey;
  label: string;
  imageUrl?: string;
  type: "icon" | "banner";
  isUploading: boolean;
  onTriggerUpload: (key: ConfigKey) => void;
  onFileSelect: (key: ConfigKey, file: File | null) => void;
  fileInputRef: (el: HTMLInputElement | null) => void;
}) {
  const isIcon = type === "icon";
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
      <p className="mb-3 text-sm font-medium text-gray-700">{label}</p>
      <div
        className={`mb-3 overflow-hidden rounded-lg border border-gray-100 bg-gray-50 ${
          isIcon ? "aspect-square max-w-[120px]" : "aspect-[2/1] w-full"
        }`}
      >
        {imageUrl ? (
          <img
            src={imageUrl}
            alt={label}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-xs text-gray-400">
            No image
          </div>
        )}
      </div>
      <input
        ref={fileInputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/svg+xml"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          onFileSelect(configKey, file ?? null);
          e.target.value = "";
        }}
      />
      <button
        type="button"
        onClick={() => onTriggerUpload(configKey)}
        disabled={isUploading}
        className="flex w-full items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 disabled:opacity-50"
      >
        {isUploading ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <ImagePlus className="h-4 w-4" />
        )}
        {isUploading ? "Uploading…" : "Upload"}
      </button>
    </div>
  );
}
