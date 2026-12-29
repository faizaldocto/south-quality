"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { SlidersHorizontal, X } from "lucide-react";

interface Category {
  id: string;
  name: string;
  slug: string;
}

interface MobileProductFiltersProps {
  categories: Category[];
  activeCategorySlug?: string;
  currentParams: Record<string, string | undefined>;
}

export function MobileProductFilters({
  categories,
  activeCategorySlug,
  currentParams,
}: MobileProductFiltersProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [minPrice, setMinPrice] = useState(currentParams.minPrice ?? "");
  const [maxPrice, setMaxPrice] = useState(currentParams.maxPrice ?? "");

  function buildUrl(overrides: Record<string, string | undefined>) {
    const q = new URLSearchParams();
    const merged = { ...currentParams, ...overrides };
    for (const [k, v] of Object.entries(merged)) {
      if (v !== undefined && v !== "") q.set(k, v);
    }
    q.delete("page");
    const qs = q.toString();
    return qs ? `/products?${qs}` : "/products";
  }

  function applyPriceFilter(e: React.FormEvent) {
    e.preventDefault();
    setDrawerOpen(false);
    startTransition(() =>
      router.push(
        buildUrl({
          minPrice: minPrice || undefined,
          maxPrice: maxPrice || undefined,
        })
      )
    );
  }

  function clearAll() {
    setMinPrice("");
    setMaxPrice("");
    setDrawerOpen(false);
    startTransition(() => router.push("/products"));
  }

  const hasPriceFilter = Boolean(currentParams.minPrice || currentParams.maxPrice);

  return (
    <div className={`lg:hidden mb-4 ${isPending ? "opacity-60" : ""}`}>
      {/* Horizontal Category Pills + Filter Button */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 -mx-4 px-4 sm:mx-0 sm:px-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <button
          type="button"
          onClick={() => setDrawerOpen(true)}
          className={`shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold border transition-colors ${
            hasPriceFilter
              ? "bg-forest-700 text-white border-forest-700"
              : "bg-white text-forest-800 border-cane-200 hover:bg-ivory-200"
          }`}
        >
          <SlidersHorizontal size={14} />
          Filters
          {hasPriceFilter && <span className="w-1.5 h-1.5 rounded-full bg-cane-200" />}
        </button>

        <Link
          href={buildUrl({ category: undefined })}
          className={`shrink-0 px-3.5 py-2 rounded-full text-xs font-medium border transition-colors ${
            !activeCategorySlug
              ? "bg-forest-700 text-white border-forest-700"
              : "bg-white text-cane-800 border-cane-200 hover:bg-ivory-200"
          }`}
        >
          All
        </Link>

        {categories.map((cat) => {
          const active = activeCategorySlug === cat.slug;
          return (
            <Link
              key={cat.id}
              href={buildUrl({ category: cat.slug })}
              className={`shrink-0 px-3.5 py-2 rounded-full text-xs font-medium border transition-colors ${
                active
                  ? "bg-forest-700 text-white border-forest-700"
                  : "bg-white text-cane-800 border-cane-200 hover:bg-ivory-200"
              }`}
            >
              {cat.name}
            </Link>
          );
        })}
      </div>

      {/* Bottom Sheet / Drawer for Price Filter */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-end sm:items-center justify-center">
          <div className="w-full sm:max-w-md bg-[#FAF6F0] rounded-t-2xl sm:rounded-2xl p-5 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-playfair text-lg font-semibold text-forest-800">
                Filter Products
              </h3>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="p-1.5 rounded-full hover:bg-ivory-200 text-cane-700"
                aria-label="Close filters"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={applyPriceFilter} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wide text-cane-700 mb-2">
                  Price Range (₹)
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="number"
                    min={0}
                    value={minPrice}
                    onChange={(e) => setMinPrice(e.target.value)}
                    placeholder="Min ₹"
                    className="w-full border border-cane-200 rounded-lg px-3 py-2 text-sm bg-white"
                  />
                  <input
                    type="number"
                    min={0}
                    value={maxPrice}
                    onChange={(e) => setMaxPrice(e.target.value)}
                    placeholder="Max ₹"
                    className="w-full border border-cane-200 rounded-lg px-3 py-2 text-sm bg-white"
                  />
                </div>
              </div>

              <div className="flex items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={clearAll}
                  className="flex-1 py-2.5 rounded-xl border border-cane-200 bg-white text-sm font-medium text-cane-800"
                >
                  Reset All
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-forest-700 text-white text-sm font-semibold"
                >
                  Apply Filters
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
