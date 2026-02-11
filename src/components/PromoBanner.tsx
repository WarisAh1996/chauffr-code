"use client";

import Image from "next/image";
import { useState } from "react";

/** Banner displays only the uploaded image. No overlays or text. */
export function PromoBanner({
  imageUrl,
  aspectRatio = "aspect-[2/1]",
}: {
  imageUrl?: string | null;
  aspectRatio?: string;
}) {
  const [imageError, setImageError] = useState(false);
  const showImage = imageUrl && !imageError;

  return (
    <div
      className={`relative w-full flex-shrink-0 snap-center overflow-hidden rounded-2xl ${aspectRatio}`}
    >
      {showImage ? (
        <Image
          src={imageUrl}
          alt=""
          fill
          className="object-cover"
          sizes="(max-width: 448px) 100vw, 448px"
          onError={() => setImageError(true)}
        />
      ) : (
        <div className="absolute inset-0 bg-[#1e293b]" />
      )}
    </div>
  );
}
