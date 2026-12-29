"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, ExternalLink, Pencil, Plus, Search, SlidersHorizontal } from "lucide-react";

interface AdminProductRow {
  id: string;
  name: string;
  slug: string;
  sku: string;
  regularPrice: number;
  status: string;
  showOnHomepage: boolean;
  isFeatured: boolean;
  isBestSeller: boolean;
  imageUrl: string | null;
  categoryName: string;
  categorySlug: string;
}

interface Props {
  initialProducts: AdminProductRow[];
  initialCarouselEnabled: boolean;
  initialCarouselTitle: string;
}

export function HomepageCarouselManager({
  initialProducts,
  initialCarouselEnabled,
  initialCarouselTitle,
}: Props) {
  const [products, setProducts] = useState(initialProducts);
  const [carouselEnabled, setCarouselEnabled] = useState(initialCarouselEnabled);
  const [carouselTitle, setCarouselTitle] = useState(initialCarouselTitle);
  const [savingSettings, setSavingSettings] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [busyId, setBusyId] = useState<string | null>(null);

  const categories = Array.from(
    new Map(
      products
        .filter((p) => p.categorySlug)
        .map((p) => [p.categorySlug, p.categoryName])
    ).entries()
  );

  const filtered = products.filter((p) => {
    const matchesSearch =
      !search.trim() ||
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.sku.toLowerCase().includes(search.toLowerCase());
    const matchesCat =
      categoryFilter === "all" || p.categorySlug === categoryFilter;
    return matchesSearch && matchesCat;
  });

  const carouselCount = products.filter(
    (p) => p.showOnHomepage && p.status === "ACTIVE"
  ).length;

  async function saveSettings(e: React.FormEvent) {
    e.preventDefault();
    setSavingSettings(true);
    setSavedNotice(false);
    try {
      const res = await fetch("/api/admin/homepage-carousel", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "settings",
          carouselEnabled,
          carouselTitle,
        }),
      });
      if (res.ok) {
        setSavedNotice(true);
        setTimeout(() => setSavedNotice(false), 2500);
      }
    } finally {
      setSavingSettings(false);
    }
  }

  async function toggleField(
    productId: string,
    field: "showOnHomepage" | "isFeatured" | "isBestSeller",
    nextValue: boolean
  ) {
    setBusyId(productId);
    setProducts((prev) =>
      prev.map((p) => (p.id === productId ? { ...p, [field]: nextValue } : p))
    );
    try {
      await fetch("/api/admin/homepage-carousel", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "product",
          productId,
          [field]: nextValue,
        }),
      });
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#203B29]">
            Products &amp; Homepage Carousel
          </h1>
          <p className="text-sm text-[#77736B] mt-1">
            Control which products appear in the homepage carousel, featured list, and best sellers.
          </p>
        </div>
        <div className="flex items-center gap-2.5 shrink-0">
          <Link
            href="/admin/products/new"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#203B29] hover:bg-[#172C1E] text-white text-sm font-medium transition-colors"
          >
            <Plus size={15} />
            Add Product
          </Link>
          <Link
            href="/"
            target="_blank"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[#E5D9C9] bg-white text-sm font-medium text-[#203B29] hover:bg-[#EFE3D3] transition-colors"
          >
            Preview Homepage
            <ExternalLink size={14} />
          </Link>
        </div>
      </div>

      {/* Carousel Global Controls */}
      <form
        onSubmit={saveSettings}
        className="bg-white rounded-xl border border-[#E5D9C9] p-5 shadow-xs space-y-4"
      >
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-2.5">
            <SlidersHorizontal size={18} className="text-[#203B29]" />
            <h2 className="font-display text-lg font-semibold text-[#203B29]">
              Homepage Carousel Settings
            </h2>
            <span className="text-xs font-medium px-2.5 py-0.5 rounded-full bg-[#EFE3D3] text-[#203B29]">
              {carouselCount} active in carousel
            </span>
          </div>

          <label className="inline-flex items-center gap-2.5 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={carouselEnabled}
              onChange={(e) => setCarouselEnabled(e.target.checked)}
              className="w-4 h-4 accent-[#203B29] rounded"
            />
            <span className="text-sm font-medium text-[#25251F]">
              Show Carousel on Homepage
            </span>
          </label>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-end">
          <div className="flex-1">
            <label className="block text-xs font-medium text-[#77736B] mb-1">
              Carousel Section Heading
            </label>
            <input
              type="text"
              value={carouselTitle}
              onChange={(e) => setCarouselTitle(e.target.value)}
              placeholder="Featured Cane Collection"
              className="w-full border border-[#E5D9C9] rounded-lg px-3.5 py-2 text-sm text-[#25251F] focus:outline-none focus:ring-2 focus:ring-[#203B29]"
            />
          </div>
          <button
            type="submit"
            disabled={savingSettings}
            className="inline-flex items-center justify-center gap-2 px-5 py-2 rounded-lg bg-[#203B29] hover:bg-[#172C1E] text-white text-sm font-medium transition-colors cursor-pointer disabled:opacity-60"
          >
            {savedNotice ? (
              <>
                <Check size={16} />
                Saved
              </>
            ) : savingSettings ? (
              "Saving..."
            ) : (
              "Save Settings"
            )}
          </button>
        </div>
      </form>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search
            size={16}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-[#77736B]"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products by name or SKU..."
            className="w-full pl-9 pr-4 py-2 rounded-lg border border-[#E5D9C9] bg-white text-sm text-[#25251F] focus:outline-none focus:ring-2 focus:ring-[#203B29]"
          />
        </div>
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="px-3.5 py-2 rounded-lg border border-[#E5D9C9] bg-white text-sm text-[#25251F] focus:outline-none focus:ring-2 focus:ring-[#203B29]"
        >
          <option value="all">All Categories ({products.length})</option>
          {categories.map(([slug, name]) => (
            <option key={slug} value={slug}>
              {name}
            </option>
          ))}
        </select>
      </div>

      {/* Products Table */}
      <div className="bg-white rounded-xl border border-[#E5D9C9] overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-[#EFE3D3]/60 border-b border-[#E5D9C9] text-left text-xs uppercase tracking-wider text-[#5E4022]">
              <tr>
                <th className="px-4 py-3 font-semibold">Product</th>
                <th className="px-4 py-3 font-semibold">Category</th>
                <th className="px-4 py-3 font-semibold">Price</th>
                <th className="px-4 py-3 font-semibold text-center">
                  Homepage Carousel
                </th>
                <th className="px-4 py-3 font-semibold text-center">
                  Featured
                </th>
                <th className="px-4 py-3 font-semibold text-center">
                  Best Seller
                </th>
                <th className="px-4 py-3 font-semibold text-right">
                  Edit
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFE3D3]">
              {filtered.map((p) => (
                <tr key={p.id} className="hover:bg-[#FAF6F0]/70">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-11 h-11 rounded-lg bg-[#F6F0E6] border border-[#E5D9C9] overflow-hidden shrink-0 flex items-center justify-center">
                        {p.imageUrl ? (
                          <img
                            src={p.imageUrl}
                            alt={p.name}
                            className="w-full h-full object-contain p-0.5"
                          />
                        ) : (
                          <span className="text-xs text-[#77736B]">—</span>
                        )}
                      </div>
                      <div className="min-w-0">
                        <Link
                          href={`/products/${p.slug}`}
                          target="_blank"
                          className="font-medium text-[#203B29] hover:underline block truncate max-w-[260px]"
                        >
                          {p.name}
                        </Link>
                        <span className="text-xs text-[#77736B]">{p.sku}</span>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-[#5B564E]">{p.categoryName}</td>
                  <td className="px-4 py-3 font-medium text-[#25251F]">
                    ₹{p.regularPrice.toLocaleString("en-IN")}
                  </td>
                  <td className="px-4 py-3 text-center">
                    <input
                      type="checkbox"
                      checked={p.showOnHomepage}
                      disabled={busyId === p.id}
                      onChange={(e) =>
                        toggleField(p.id, "showOnHomepage", e.target.checked)
                      }
                      aria-label={`Show ${p.name} on homepage carousel`}
                      className="w-4 h-4 accent-[#203B29] cursor-pointer"
                    />
                  </td>
                  <td className="px-4 py-3 text-center">
                    <input
                      type="checkbox"
                      checked={p.isFeatured}
                      disabled={busyId === p.id}
                      onChange={(e) =>
                        toggleField(p.id, "isFeatured", e.target.checked)
                      }
                      aria-label={`Mark ${p.name} as featured`}
                      className="w-4 h-4 accent-[#B88753] cursor-pointer"
                    />
                  </td>
                  <td className="px-4 py-3 text-center">
                    <input
                      type="checkbox"
                      checked={p.isBestSeller}
                      disabled={busyId === p.id}
                      onChange={(e) =>
                        toggleField(p.id, "isBestSeller", e.target.checked)
                      }
                      aria-label={`Mark ${p.name} as best seller`}
                      className="w-4 h-4 accent-[#203B29] cursor-pointer"
                    />
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Link
                      href={`/admin/products/${p.id}`}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#E5D9C9] hover:bg-[#EFE3D3] text-xs font-medium text-[#203B29] transition-colors"
                    >
                      <Pencil size={12} />
                      Edit
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
