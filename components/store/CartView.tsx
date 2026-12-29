"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";

export interface CartItemView {
  id: string;
  productId: string;
  name: string;
  slug: string;
  imageUrl: string | null;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
}

export function CartView({ initialItems }: { initialItems: CartItemView[] }) {
  const [items, setItems] = useState(initialItems);
  const [busyId, setBusyId] = useState<string | null>(null);

  const subtotal = items.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0);

  async function updateQty(itemId: string, nextQty: number) {
    setBusyId(itemId);
    if (nextQty <= 0) {
      setItems((prev) => prev.filter((i) => i.id !== itemId));
    } else {
      setItems((prev) =>
        prev.map((i) =>
          i.id === itemId
            ? { ...i, quantity: nextQty, lineTotal: i.unitPrice * nextQty }
            : i
        )
      );
    }

    try {
      await fetch("/api/cart", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ itemId, quantity: nextQty }),
      });
    } finally {
      setBusyId(null);
    }
  }

  if (items.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-cane-100 p-10 text-center max-w-lg mx-auto">
        <div className="w-14 h-14 rounded-full bg-[#EFE3D3] text-[#203B29] flex items-center justify-center mx-auto mb-4">
          <ShoppingBag size={26} />
        </div>
        <h2 className="font-playfair text-2xl font-semibold text-cane-900 mb-2">
          Your cart is empty
        </h2>
        <p className="text-sm text-cane-500 mb-6">
          Explore our handcrafted cane sofa sets, swings, chairs, and more.
        </p>
        <Link
          href="/products"
          className="inline-flex items-center gap-2 bg-forest-700 hover:bg-forest-800 text-white px-6 py-3 rounded-xl font-semibold text-sm transition-colors"
        >
          Browse Products
          <ArrowRight size={16} />
        </Link>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      {/* Items */}
      <div className="lg:col-span-8 space-y-3">
        {items.map((item) => (
          <div
            key={item.id}
            className="bg-white rounded-xl border border-cane-100 p-4 flex gap-4 items-center shadow-xs"
          >
            <Link
              href={`/products/${item.slug}`}
              className="w-20 h-20 rounded-lg bg-[#F6F0E6] border border-cane-100 overflow-hidden shrink-0 flex items-center justify-center"
            >
              {item.imageUrl ? (
                <img
                  src={item.imageUrl}
                  alt={item.name}
                  className="w-full h-full object-contain p-1"
                />
              ) : (
                <ShoppingBag size={22} className="text-cane-300" />
              )}
            </Link>

            <div className="flex-1 min-w-0">
              <Link
                href={`/products/${item.slug}`}
                className="font-playfair font-semibold text-cane-900 hover:text-forest-700 line-clamp-1"
              >
                {item.name}
              </Link>
              <p className="text-sm text-forest-700 font-semibold mt-0.5">
                ₹{item.unitPrice.toLocaleString("en-IN")}
              </p>

              <div className="mt-2.5 flex items-center gap-3">
                <div className="inline-flex items-center border border-cane-200 rounded-lg bg-ivory-50">
                  <button
                    type="button"
                    disabled={busyId === item.id}
                    onClick={() => updateQty(item.id, item.quantity - 1)}
                    className="p-1.5 text-cane-700 hover:text-forest-800 cursor-pointer"
                    aria-label="Decrease quantity"
                  >
                    <Minus size={14} />
                  </button>
                  <span className="px-3 text-sm font-medium text-cane-900">
                    {item.quantity}
                  </span>
                  <button
                    type="button"
                    disabled={busyId === item.id}
                    onClick={() => updateQty(item.id, item.quantity + 1)}
                    className="p-1.5 text-cane-700 hover:text-forest-800 cursor-pointer"
                    aria-label="Increase quantity"
                  >
                    <Plus size={14} />
                  </button>
                </div>

                <button
                  type="button"
                  disabled={busyId === item.id}
                  onClick={() => updateQty(item.id, 0)}
                  className="text-xs text-red-600 hover:text-red-800 inline-flex items-center gap-1 cursor-pointer"
                >
                  <Trash2 size={13} />
                  Remove
                </button>
              </div>
            </div>

            <div className="text-right font-bold text-cane-900 shrink-0">
              ₹{(item.unitPrice * item.quantity).toLocaleString("en-IN")}
            </div>
          </div>
        ))}
      </div>

      {/* Summary */}
      <div className="lg:col-span-4 bg-white rounded-2xl border border-cane-100 p-6 shadow-sm space-y-4">
        <h2 className="font-playfair text-xl font-semibold text-cane-900">
          Order Summary
        </h2>
        <div className="flex justify-between text-sm text-cane-600">
          <span>Subtotal ({items.reduce((s, i) => s + i.quantity, 0)} items)</span>
          <span className="font-semibold text-cane-900">
            ₹{subtotal.toLocaleString("en-IN")}
          </span>
        </div>
        <div className="flex justify-between text-sm text-cane-600">
          <span>Shipping</span>
          <span className="text-xs text-cane-500">Calculated at checkout</span>
        </div>
        <div className="pt-3 border-t border-cane-100 flex justify-between text-base font-bold text-forest-800">
          <span>Estimated Total</span>
          <span>₹{subtotal.toLocaleString("en-IN")}</span>
        </div>

        <Link
          href="/checkout"
          className="w-full inline-flex items-center justify-center gap-2 bg-forest-700 hover:bg-forest-800 text-white py-3 px-6 rounded-xl font-semibold text-sm transition-colors"
        >
          Proceed to Checkout
          <ArrowRight size={16} />
        </Link>
      </div>
    </div>
  );
}
