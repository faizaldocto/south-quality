"use client";

import Image from "next/image";
import { useState } from "react";
import { Armchair } from "lucide-react";

interface GalleryImage {
  url: string;
  alt: string;
}

export function ProductGallery({ images }: { images: GalleryImage[] }) {
  const [active, setActive] = useState(0);

  if (images.length === 0) {
    return (
      <div className="aspect-square rounded-2xl bg-[#F6F0E6] border border-cane-200/70 flex items-center justify-center text-cane-300">
        <Armchair size={64} strokeWidth={1.4} />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Main image */}
      <div className="relative aspect-square rounded-2xl overflow-hidden bg-[#F6F0E6] border border-cane-200/70 shadow-sm">
        <Image
          src={images[active].url}
          alt={images[active].alt}
          fill
          className="object-contain p-3"
          sizes="(max-width: 1024px) 100vw, 50vw"
          priority
        />
      </div>

      {/* Thumbnails */}
      {images.length > 1 && (
        <div className="flex gap-3 overflow-x-auto pb-1">
          {images.map((img, idx) => (
            <button
              key={idx}
              onClick={() => setActive(idx)}
              className={`flex-shrink-0 relative w-20 h-20 rounded-xl overflow-hidden border-2 bg-[#F6F0E6] transition-all ${
                idx === active
                  ? "border-forest-600 shadow-md"
                  : "border-cane-200 hover:border-cane-400"
              }`}
              aria-label={`View image ${idx + 1}`}
            >
              <Image
                src={img.url}
                alt={img.alt}
                fill
                className="object-contain p-1"
                sizes="80px"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
