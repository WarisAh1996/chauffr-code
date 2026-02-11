"use client";

import { Car, PlaneTakeoff, PlaneLanding, Clock } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import type { ServiceIconName } from "./ServiceIconSlot";

const ICON_MAP: Record<ServiceIconName, LucideIcon> = {
  car: Car,
  planeTakeoff: PlaneTakeoff,
  planeLanding: PlaneLanding,
  clock: Clock,
};

function isSvgUrl(url: string): boolean {
  return url?.toLowerCase().includes(".svg") ?? false;
}

interface ScheduleServiceIconProps {
  label: string;
  iconName: ServiceIconName;
  imageUrl?: string | null;
  isActive: boolean;
  onClick: () => void;
}

/** Figma: 98x106.4px container. Selected: #E3F0F5 + 1px border. 12px vertical padding. Icon-label gap 8px. Inner icon: 68x68px, 14.4px radius. */
export function ScheduleServiceIcon({
  label,
  iconName,
  imageUrl,
  isActive,
  onClick,
}: ScheduleServiceIconProps) {
  const [imageError, setImageError] = useState(false);
  const showImage = imageUrl && !imageError;
  const Icon = ICON_MAP[iconName] ?? Clock;
  const useSvg = showImage && isSvgUrl(imageUrl);

  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex h-[106.4px] w-[98px] flex-shrink-0 flex-col items-center justify-start transition-opacity hover:opacity-90 ${
        isActive
          ? "rounded-[14.4px] border border-slate-300 bg-[#E3F0F5] pt-[12px] pb-[12px]"
          : "py-3"
      }`}
    >
      {/* Internal icon container: always 68x68px, 14.4px radius, navy gradient — never changes size */}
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
            <Icon className="h-10 w-10 text-white" strokeWidth={2} />
          )}
        </span>
      {/* 8px gap between icon and label */}
      <span className="mt-2 text-center text-xs font-medium text-[#001C2E]">
        {label}
      </span>
    </button>
  );
}
