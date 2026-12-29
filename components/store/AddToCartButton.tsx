"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ShoppingBag, Zap } from "lucide-react";

interface AddToCartButtonProps {
  productId: string;
  productName: string;
  variantId?: string;
  inStock: boolean;
}

export function AddToCartButton({
  productId,
  variantId,
  inStock,
}: AddToCartButtonProps) {
  const router = useRouter();
  const [status, setStatus] = useState<"idle" | "adding" | "added" | "buying">("idle");

  async function addItem() {
    const res = await fetch("/api/cart", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId, variantId, quantity: 1 }),
    });
    if (!res.ok) throw new Error("Failed to add");
  }

  async function handleAddToCart() {
    if (!inStock || status !== "idle") return;
    setStatus("adding");

    try {
      await addItem();
      setStatus("added");
      setTimeout(() => setStatus("idle"), 2000);
    } catch {
      setStatus("idle");
    }
  }

  async function handleBuyNow() {
    if (!inStock || status !== "idle") return;
    setStatus("buying");

    try {
      await addItem();
      router.push("/checkout");
    } catch {
      setStatus("idle");
    }
  }

  if (!inStock) {
    return (
      <button
        disabled
        className="flex-1 py-3 px-6 rounded-xl font-semibold bg-cane-100 text-cane-400 cursor-not-allowed"
      >
        Out of Stock
      </button>
    );
  }

  return (
    <div className="flex-1 flex flex-col gap-2.5">
      <button
        type="button"
        onClick={handleAddToCart}
        disabled={status !== "idle"}
        className={`w-full inline-flex items-center justify-center gap-2 py-3 px-6 rounded-xl font-semibold transition-all duration-200 cursor-pointer ${
          status === "added"
            ? "bg-forest-500 text-white scale-[0.98]"
            : "bg-forest-700 text-white hover:bg-forest-800 active:scale-[0.98]"
        }`}
      >
        <ShoppingBag size={18} />
        {status === "adding"
          ? "Adding..."
          : status === "added"
            ? "Added to Cart"
            : "Add to Cart"}
      </button>

      <button
        type="button"
        onClick={handleBuyNow}
        disabled={status !== "idle"}
        className="w-full inline-flex items-center justify-center gap-2 py-3 px-6 rounded-xl font-semibold bg-[#B88753] hover:bg-[#9A6E3E] text-white transition-all duration-200 active:scale-[0.98] cursor-pointer"
      >
        <Zap size={17} />
        {status === "buying" ? "Redirecting to Checkout..." : "Buy Now"}
      </button>
    </div>
  );
}
