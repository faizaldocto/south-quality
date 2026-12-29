"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Heart } from "lucide-react";

interface WishlistButtonProps {
  productId: string;
  initialSaved?: boolean;
}

export function WishlistButton({ productId, initialSaved = false }: WishlistButtonProps) {
  const router = useRouter();
  const [saved, setSaved] = useState(initialSaved);
  const [busy, setBusy] = useState(false);

  async function handleToggle(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    if (busy) return;
    setBusy(true);

    try {
      const res = await fetch("/api/wishlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId }),
      });

      if (res.status === 401) {
        router.push("/auth/login?callbackUrl=/account/wishlist");
        return;
      }

      if (res.ok) {
        const data = await res.json();
        setSaved(Boolean(data.saved));
        router.refresh();
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handleToggle}
      disabled={busy}
      aria-label={saved ? "Remove from wishlist" : "Add to wishlist"}
      className={`w-8 h-8 rounded-full bg-white/90 backdrop-blur-sm flex items-center justify-center shadow-xs transition-all cursor-pointer ${
        saved
          ? "text-red-500 opacity-100"
          : "text-cane-500 hover:text-red-500 opacity-90 lg:opacity-0 lg:group-hover:opacity-100"
      }`}
    >
      <Heart size={15} className={saved ? "fill-red-500 text-red-500" : ""} />
    </button>
  );
}
