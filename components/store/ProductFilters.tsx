"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState, useTransition } from "react";

interface Category {
  id: string;
  name: string;
  slug: string;
  icon: string | null;
}

interface SortOption {
  label: string;
  value: string;
}

interface ProductFiltersProps {
  categories: Category[];
  activeCategorySlug?: string;
  activeSort: string;
  sortOptions: SortOption[];
  currentParams: Record<string, string | undefined>;
}

export function ProductFilters({
  categories,
  activeCategorySlug,
  activeSort,
  sortOptions,
  currentParams,
}: ProductFiltersProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const [minPrice, setMinPrice] = useState(currentParams.minPrice ?? "");
  const [maxPrice, setMaxPrice] = useState(currentParams.maxPrice ?? "");

  function buildUrl(overrides: Record<string, string | undefined>) {
    const q = new URLSearchParams();
    const merged = { ...currentParams, ...overrides };
    for (const [k, v] of Object.entries(merged)) {
      if (v !== undefined && v !== "") q.set(k, v);
    }
    q.delete("page");
    return `/products?${q.toString()}`;
  }

  function applyPriceFilter() {
    const url = buildUrl({
      minPrice: minPrice || undefined,
      maxPrice: maxPrice || undefined,
    });
    startTransition(() => router.push(url));
  }

  function clearPriceFilter() {
    setMinPrice("");
    setMaxPrice("");
    const url = buildUrl({ minPrice: undefined, maxPrice: undefined });
    startTransition(() => router.push(url));
  }

  const hasActiveFilters =
    activeCategorySlug ||
    currentParams.minPrice ||
    currentParams.maxPrice ||
    currentParams.q;

  return (
    <div
      className={`space-y-6 ${isPending ? "opacity-60 pointer-events-none" : ""}`}
    >
      {/* Clear all */}
      {hasActiveFilters && (
        <Link
          href="/products"
          className="block text-sm text-forest-600 hover:text-forest-800 font-medium underline underline-offset-2"
        >
          Clear all filters
        </Link>
      )}

      {/* Sort — desktop only */}
      <div className="hidden lg:block">
        <h3 className="text-sm font-semibold text-cane-800 uppercase tracking-wide mb-3">
          Sort by
        </h3>
        <div className="space-y-1">
          {sortOptions.map((opt) => (
            <Link
              key={opt.value}
              href={buildUrl({ sort: opt.value })}
              className={`block px-3 py-2 rounded-lg text-sm transition-colors ${
                activeSort === opt.value
                  ? "bg-forest-700 text-white font-medium"
                  : "text-cane-700 hover:bg-ivory-200"
              }`}
            >
              {opt.label}
            </Link>
          ))}
        </div>
      </div>

      {/* Categories */}
      <div>
        <h3 className="text-sm font-semibold text-cane-800 uppercase tracking-wide mb-3">
          Category
        </h3>
        <div className="space-y-1">
          <Link
            href={buildUrl({ category: undefined })}
            className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors ${
              !activeCategorySlug
                ? "bg-forest-700 text-white font-medium"
                : "text-cane-700 hover:bg-ivory-200"
            }`}
          >
            All Products
          </Link>
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={buildUrl({ category: cat.slug })}
              className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors ${
                activeCategorySlug === cat.slug
                  ? "bg-forest-700 text-white font-medium"
                  : "text-cane-700 hover:bg-ivory-200"
              }`}
            >
              {cat.icon && <span>{cat.icon}</span>}
              {cat.name}
            </Link>
          ))}
        </div>
      </div>

      {/* Price range */}
      <div>
        <h3 className="text-sm font-semibold text-cane-800 uppercase tracking-wide mb-3">
          Price Range
        </h3>
        <div className="space-y-3">
          <div className="flex gap-2">
            <div className="flex-1">
              <label className="text-xs text-cane-500 mb-1 block">Min ₹</label>
              <input
                type="number"
                min={0}
                step={500}
                placeholder="0"
                value={minPrice}
                onChange={(e) => setMinPrice(e.target.value)}
                className="w-full border border-cane-200 rounded-lg px-3 py-2 text-sm text-cane-800 focus:outline-none focus:ring-2 focus:ring-forest-500"
              />
            </div>
            <div className="flex-1">
              <label className="text-xs text-cane-500 mb-1 block">Max ₹</label>
              <input
                type="number"
                min={0}
                step={500}
                placeholder="Any"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                className="w-full border border-cane-200 rounded-lg px-3 py-2 text-sm text-cane-800 focus:outline-none focus:ring-2 focus:ring-forest-500"
              />
            </div>
          </div>
          <div className="flex gap-2">
            <button
              onClick={applyPriceFilter}
              className="flex-1 bg-forest-700 text-white py-2 rounded-lg text-sm font-medium hover:bg-forest-800 transition-colors"
            >
              Apply
            </button>
            {(currentParams.minPrice || currentParams.maxPrice) && (
              <button
                onClick={clearPriceFilter}
                className="px-3 py-2 border border-cane-200 rounded-lg text-sm text-cane-600 hover:bg-ivory-100 transition-colors"
              >
                Clear
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Quick price presets */}
      <div className="space-y-1">
        {[
          { label: "Under ₹5,000", min: "", max: "5000" },
          { label: "₹5,000 – ₹15,000", min: "5000", max: "15000" },
          { label: "₹15,000 – ₹30,000", min: "15000", max: "30000" },
          { label: "Above ₹30,000", min: "30000", max: "" },
        ].map((preset) => (
          <Link
            key={preset.label}
            href={buildUrl({ minPrice: preset.min || undefined, maxPrice: preset.max || undefined })}
            className={`block px-3 py-1.5 rounded-lg text-sm transition-colors ${
              currentParams.minPrice === (preset.min || undefined) &&
              currentParams.maxPrice === (preset.max || undefined)
                ? "bg-ivory-200 text-cane-900 font-medium"
                : "text-cane-600 hover:bg-ivory-100"
            }`}
          >
            {preset.label}
          </Link>
        ))}
      </div>
    </div>
  );
}
