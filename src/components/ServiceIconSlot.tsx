"use client";

import { Car, PlaneTakeoff, PlaneLanding, Clock } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import Image from "next/image";
import { useState } from "react";

/** Figma: 68x68 shell, 14.4px radius, 12px frame padding */

/** Serializable icon names — only these are passed from Server to Client */
export type ServiceIconName = "car" | "planeTakeoff" | "planeLanding" | "clock";

const ICON_MAP: Record<ServiceIconName, LucideIcon> = {
  car: Car,
  planeTakeoff: PlaneTakeoff,
  planeLanding: PlaneLanding,
  clock: Clock,
};

function isSvgUrl(url: string): boolean {
  return url?.toLowerCase().includes(".svg") ?? false;
}

export function ServiceIconSlot({
  imageUrl,
  iconName,
  label,
}: {
  imageUrl?: string | null;
  iconName: ServiceIconName;
  label: string;
}) {
  const [imageError, setImageError] = useState(false);
  const showImage = imageUrl && !imageError;
  const Icon = ICON_MAP[iconName] ?? Clock;
  const useSvg = showImage && isSvgUrl(imageUrl);

  return (
    <button
      type="button"
      className="flex flex-col items-center gap-3 transition-opacity hover:opacity-90"
    >
      {/* Navy shell: 68x68, grid center, gradient + border */}
      <span
        className="grid h-[68px] w-[68px] flex-shrink-0 place-items-center overflow-hidden rounded-[14.4px] border border-white/10"
        style={{
          background: "linear-gradient(180deg, #01446B 0%, #001C2E 100%)",
        }}
      >
        {showImage ? (
          <span className="p-2">
            <Image
              src={imageUrl}
              alt={label}
              width={40}
              height={40}
              className={`w-full h-full object-contain ${
                useSvg ? "brightness-0 invert" : ""
              }`}
              unoptimized={!!useSvg}
              onError={() => setImageError(true)}
            />
          </span>
        ) : (
          <Icon
            className="h-10 w-10 text-white"
            strokeWidth={2}
          />
        )}
      </span>
      <span className="text-center text-sm font-medium text-black">{label}</span>
    </button>
  );
}
