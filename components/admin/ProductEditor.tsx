"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Check,
  ExternalLink,
  ImagePlus,
  Star,
  Trash2,
  Upload,
} from "lucide-react";

export interface ProductImageInput {
  url: string;
  altText: string;
  isMain: boolean;
}

export interface ProductFormData {
  id?: string;
  name: string;
  slug: string;
  sku: string;
  categoryId: string;
  status: string;
  regularPrice: number;
  salePrice: string;
  shortDescription: string;
  description: string;
  material: string;
  caneType: string;
  frameType: string;
  finish: string;
  colour: string;
  hasCushion: boolean;
  isIndoor: boolean;
  isOutdoor: boolean;
  assemblyRequired: boolean;
  careInstructions: string;
  warrantyInfo: string;
  showOnHomepage: boolean;
  isFeatured: boolean;
  isBestSeller: boolean;
  isNewArrival: boolean;
  images: ProductImageInput[];
  swingAttributes?: {
    isEligible: boolean;
    swingSubtype: string;
    seats: string;
    maxWeightKg: string;
    capacityVerification: string;
    dimensionUnit: string;
    overallWidth: string;
    overallDepth: string;
    overallHeight: string;
    indoorSuitable: boolean;
    balconySuitable: boolean;
    terraceSuitable: boolean;
    gardenSuitable: boolean;
    outdoorSuitable: boolean;
    standIncluded: boolean;
    requiresMetalStand: boolean;
    requiresCeilingInstall: boolean;
    cushionIncluded: boolean;
    backSupport: boolean;
    armrest: boolean;
    ergonomicDesign: boolean;
    isFeaturedRec: boolean;
    priority: number;
    excludeFromRec: boolean;
  };
}

interface CategoryOption {
  id: string;
  name: string;
}

export function ProductEditor({
  initialData,
  categories,
  mode,
}: {
  initialData: ProductFormData;
  categories: CategoryOption[];
  mode: "create" | "edit";
}) {
  const router = useRouter();
  const [form, setForm] = useState<ProductFormData>(initialData);
  const [newImageUrl, setNewImageUrl] = useState("");
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function updateField<K extends keyof ProductFormData>(key: K, value: ProductFormData[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setUploading(true);
    setError(null);

    try {
      for (const file of Array.from(files)) {
        const fd = new FormData();
        fd.append("file", file);
        const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Upload failed");

        setForm((prev) => ({
          ...prev,
          images: [
            ...prev.images,
            {
              url: data.url,
              altText: prev.name || "Product image",
              isMain: prev.images.length === 0,
            },
          ],
        }));
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Image upload failed");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  }

  function addImageByUrl() {
    const url = newImageUrl.trim();
    if (!url) return;
    setForm((prev) => ({
      ...prev,
      images: [
        ...prev.images,
        { url, altText: prev.name || "Product image", isMain: prev.images.length === 0 },
      ],
    }));
    setNewImageUrl("");
  }

  function setMainImage(index: number) {
    setForm((prev) => ({
      ...prev,
      images: prev.images.map((img, i) => ({ ...img, isMain: i === index })),
    }));
  }

  function removeImage(index: number) {
    setForm((prev) => {
      const next = prev.images.filter((_, i) => i !== index);
      if (next.length > 0 && !next.some((i) => i.isMain)) {
        next[0] = { ...next[0], isMain: true };
      }
      return { ...prev, images: next };
    });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setSaved(false);
    setError(null);

    try {
      const endpoint =
        mode === "create"
          ? "/api/admin/products"
          : `/api/admin/products/${form.id}`;
      const method = mode === "create" ? "POST" : "PATCH";

      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to save product");

      setSaved(true);
      if (mode === "create" && data.id) {
        router.push(`/admin/products/${data.id}`);
      } else {
        router.refresh();
        setTimeout(() => setSaved(false), 2500);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save product");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (mode !== "edit" || !form.id) return;
    if (!window.confirm(`Delete "${form.name}"? This cannot be undone.`)) return;
    const res = await fetch(`/api/admin/products/${form.id}`, { method: "DELETE" });
    if (res.ok) {
      router.push("/admin/products");
      router.refresh();
    }
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-5xl mx-auto space-y-6 pb-12">
      {/* Top Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link
            href="/admin/products"
            className="p-2 rounded-lg border border-[#E5D9C9] bg-white hover:bg-[#EFE3D3] text-[#203B29]"
          >
            <ArrowLeft size={16} />
          </Link>
          <div>
            <h1 className="font-display text-2xl font-bold text-[#203B29]">
              {mode === "create" ? "Add New Product" : `Edit: ${form.name}`}
            </h1>
            <p className="text-xs text-[#77736B]">
              Update product images, pricing, descriptions, and specifications shown on the storefront.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          {mode === "edit" && form.slug && (
            <Link
              href={`/products/${form.slug}`}
              target="_blank"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#E5D9C9] bg-white hover:bg-[#EFE3D3] text-xs font-medium text-[#203B29]"
            >
              View on Site <ExternalLink size={13} />
            </Link>
          )}
          {mode === "edit" && (
            <button
              type="button"
              onClick={handleDelete}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-red-200 bg-white hover:bg-red-50 text-xs font-medium text-red-600 cursor-pointer"
            >
              <Trash2 size={14} /> Delete
            </button>
          )}
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-1.5 px-5 py-2 rounded-lg bg-[#203B29] hover:bg-[#172C1E] text-white text-sm font-medium cursor-pointer disabled:opacity-60"
          >
            {saved ? (
              <>
                <Check size={15} /> Saved
              </>
            ) : saving ? (
              "Saving..."
            ) : (
              "Save Product"
            )}
          </button>
        </div>
      </div>

      {error && (
        <div className="p-3.5 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* 1. Product Images */}
      <section className="bg-white rounded-xl border border-[#E5D9C9] p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-semibold text-[#203B29]">
              Product Images
            </h2>
            <p className="text-xs text-[#77736B]">
              Upload photos from your computer or paste an image URL. Click the star to set the main image.
            </p>
          </div>
          <label className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#EFE3D3] hover:bg-[#E5D3BC] text-[#203B29] text-xs font-semibold cursor-pointer shrink-0">
            <Upload size={14} />
            {uploading ? "Uploading..." : "Upload Image(s)"}
            <input
              type="file"
              accept="image/*"
              multiple
              onChange={handleFileUpload}
              disabled={uploading}
              className="hidden"
            />
          </label>
        </div>

        {/* Add by URL */}
        <div className="flex gap-2">
          <input
            type="text"
            value={newImageUrl}
            onChange={(e) => setNewImageUrl(e.target.value)}
            placeholder="Or paste image URL (e.g. /uploads/products/... or https://...)"
            className="flex-1 border border-[#E5D9C9] rounded-lg px-3 py-2 text-sm"
          />
          <button
            type="button"
            onClick={addImageByUrl}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-[#E5D9C9] hover:bg-[#FAF6F0] text-sm font-medium text-[#203B29] cursor-pointer"
          >
            <ImagePlus size={15} /> Add URL
          </button>
        </div>

        {form.images.length === 0 ? (
          <div className="p-8 rounded-lg border border-dashed border-[#D9B78D] text-center text-sm text-[#77736B]">
            No images added yet. Upload a photo above.
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {form.images.map((img, idx) => (
              <div
                key={`${img.url}-${idx}`}
                className={`rounded-xl border-2 overflow-hidden bg-[#F6F0E6] ${
                  img.isMain ? "border-[#203B29]" : "border-[#E5D9C9]"
                }`}
              >
                <div className="aspect-square relative flex items-center justify-center p-2">
                  <img
                    src={img.url}
                    alt={img.altText || form.name}
                    className="w-full h-full object-contain"
                  />
                  {img.isMain && (
                    <span className="absolute top-2 left-2 bg-[#203B29] text-white text-[0.65rem] font-semibold px-2 py-0.5 rounded-full">
                      Main
                    </span>
                  )}
                </div>
                <div className="bg-white p-2 border-t border-[#E5D9C9] space-y-1.5">
                  <input
                    type="text"
                    value={img.altText}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        images: prev.images.map((item, i) =>
                          i === idx ? { ...item, altText: e.target.value } : item
                        ),
                      }))
                    }
                    placeholder="Alt text"
                    className="w-full border border-[#E5D9C9] rounded px-2 py-1 text-xs"
                  />
                  <div className="flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => setMainImage(idx)}
                      className={`inline-flex items-center gap-1 text-xs font-medium cursor-pointer ${
                        img.isMain ? "text-[#203B29]" : "text-[#77736B] hover:text-[#203B29]"
                      }`}
                    >
                      <Star size={12} className={img.isMain ? "fill-[#B88753] text-[#B88753]" : ""} />
                      {img.isMain ? "Main Image" : "Set Main"}
                    </button>
                    <button
                      type="button"
                      onClick={() => removeImage(idx)}
                      className="text-red-600 hover:text-red-800 p-1 cursor-pointer"
                      aria-label="Remove image"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 2. Basic Info & Pricing */}
      <section className="bg-white rounded-xl border border-[#E5D9C9] p-6 space-y-4">
        <h2 className="font-display text-lg font-semibold text-[#203B29]">
          Basic Details &amp; Pricing
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-[#5B564E] mb-1">Product Name *</label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => updateField("name", e.target.value)}
              className="w-full border border-[#E5D9C9] rounded-lg px-3.5 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#5B564E] mb-1">URL Slug *</label>
            <input
              type="text"
              required
              value={form.slug}
              onChange={(e) => updateField("slug", e.target.value)}
              className="w-full border border-[#E5D9C9] rounded-lg px-3.5 py-2 text-sm font-mono"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#5B564E] mb-1">SKU *</label>
            <input
              type="text"
              required
              value={form.sku}
              onChange={(e) => updateField("sku", e.target.value)}
              className="w-full border border-[#E5D9C9] rounded-lg px-3.5 py-2 text-sm font-mono"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#5B564E] mb-1">Category</label>
            <select
              value={form.categoryId}
              onChange={(e) => updateField("categoryId", e.target.value)}
              className="w-full border border-[#E5D9C9] rounded-lg px-3.5 py-2 text-sm"
            >
              <option value="">Uncategorized</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-[#5B564E] mb-1">Status</label>
            <select
              value={form.status}
              onChange={(e) => updateField("status", e.target.value)}
              className="w-full border border-[#E5D9C9] rounded-lg px-3.5 py-2 text-sm"
            >
              <option value="ACTIVE">Active (Visible)</option>
              <option value="OUT_OF_STOCK">Out of Stock</option>
              <option value="DRAFT">Draft</option>
              <option value="INACTIVE">Inactive</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-[#5B564E] mb-1">Regular Price (₹) *</label>
            <input
              type="number"
              min={0}
              required
              value={form.regularPrice}
              onChange={(e) => updateField("regularPrice", Number(e.target.value))}
              className="w-full border border-[#E5D9C9] rounded-lg px-3.5 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#5B564E] mb-1">Sale Price (₹, optional)</label>
            <input
              type="number"
              min={0}
              value={form.salePrice}
              onChange={(e) => updateField("salePrice", e.target.value)}
              placeholder="Leave blank if no discount"
              className="w-full border border-[#E5D9C9] rounded-lg px-3.5 py-2 text-sm"
            />
          </div>
        </div>
      </section>

      {/* 3. Descriptions */}
      <section className="bg-white rounded-xl border border-[#E5D9C9] p-6 space-y-4">
        <h2 className="font-display text-lg font-semibold text-[#203B29]">Descriptions</h2>
        <div>
          <label className="block text-xs font-medium text-[#5B564E] mb-1">Short Description</label>
          <textarea
            rows={2}
            value={form.shortDescription}
            onChange={(e) => updateField("shortDescription", e.target.value)}
            className="w-full border border-[#E5D9C9] rounded-lg px-3.5 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-[#5B564E] mb-1">Full Description</label>
          <textarea
            rows={4}
            value={form.description}
            onChange={(e) => updateField("description", e.target.value)}
            className="w-full border border-[#E5D9C9] rounded-lg px-3.5 py-2 text-sm"
          />
        </div>
      </section>

      {/* 4. Specifications & Care */}
      <section className="bg-white rounded-xl border border-[#E5D9C9] p-6 space-y-4">
        <h2 className="font-display text-lg font-semibold text-[#203B29]">
          Specifications &amp; Care
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-medium text-[#5B564E] mb-1">Material</label>
            <input
              type="text"
              value={form.material}
              onChange={(e) => updateField("material", e.target.value)}
              className="w-full border border-[#E5D9C9] rounded-lg px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#5B564E] mb-1">Cane Type</label>
            <input
              type="text"
              value={form.caneType}
              onChange={(e) => updateField("caneType", e.target.value)}
              className="w-full border border-[#E5D9C9] rounded-lg px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#5B564E] mb-1">Frame Type</label>
            <input
              type="text"
              value={form.frameType}
              onChange={(e) => updateField("frameType", e.target.value)}
              className="w-full border border-[#E5D9C9] rounded-lg px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#5B564E] mb-1">Finish</label>
            <input
              type="text"
              value={form.finish}
              onChange={(e) => updateField("finish", e.target.value)}
              className="w-full border border-[#E5D9C9] rounded-lg px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#5B564E] mb-1">Colour</label>
            <input
              type="text"
              value={form.colour}
              onChange={(e) => updateField("colour", e.target.value)}
              className="w-full border border-[#E5D9C9] rounded-lg px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#5B564E] mb-1">Warranty Info</label>
            <input
              type="text"
              value={form.warrantyInfo}
              onChange={(e) => updateField("warrantyInfo", e.target.value)}
              className="w-full border border-[#E5D9C9] rounded-lg px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-[#5B564E] mb-1">Care Instructions</label>
          <textarea
            rows={2}
            value={form.careInstructions}
            onChange={(e) => updateField("careInstructions", e.target.value)}
            className="w-full border border-[#E5D9C9] rounded-lg px-3.5 py-2 text-sm"
          />
        </div>

        <div className="flex flex-wrap gap-6 pt-2 text-sm">
          {[
            ["isIndoor", "Indoor Use"],
            ["isOutdoor", "Outdoor / Balcony Use"],
            ["hasCushion", "Includes Cushion"],
            ["assemblyRequired", "Assembly Required"],
            ["showOnHomepage", "Show in Homepage Carousel"],
            ["isFeatured", "Featured"],
            ["isBestSeller", "Best Seller"],
            ["isNewArrival", "New Arrival"],
          ].map(([key, label]) => (
            <label key={key} className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(form[key as keyof ProductFormData])}
                onChange={(e) =>
                  updateField(key as keyof ProductFormData, e.target.checked as never)
                }
                className="w-4 h-4 accent-[#203B29]"
              />
              <span>{label}</span>
            </label>
          ))}
        </div>
      </section>

      {/* 5. Recommendation & Suitability Attributes (Smart Swing Finder) */}
      {form.swingAttributes && (
        <section className="bg-white rounded-xl border border-[#E5D9C9] p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-lg font-semibold text-[#203B29]">
                Recommendation &amp; Suitability Attributes
              </h2>
              <p className="text-xs text-[#77736B]">
                Controls eligibility, verified safety limits, and scoring in Smart Swing Finder.
              </p>
            </div>
            <label className="inline-flex items-center gap-2 text-sm font-semibold text-[#203B29] cursor-pointer">
              <input
                type="checkbox"
                checked={form.swingAttributes.isEligible}
                onChange={(e) =>
                  updateField("swingAttributes", {
                    ...form.swingAttributes!,
                    isEligible: e.target.checked,
                  })
                }
                className="w-4 h-4 accent-[#203B29]"
              />
              Eligible for Swing Finder
            </label>
          </div>

          {form.swingAttributes.isEligible &&
            (!form.swingAttributes.maxWeightKg ||
              form.swingAttributes.capacityVerification === "NOT_VERIFIED" ||
              !form.swingAttributes.seats ||
              !form.swingAttributes.overallWidth ||
              form.images.length === 0) && (
              <div className="p-3.5 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-900 space-y-1">
                <p className="font-semibold">Product Readiness Warning:</p>
                <ul className="list-disc list-inside space-y-0.5">
                  {!form.swingAttributes.maxWeightKg && <li>Missing maximum supported weight (kg).</li>}
                  {form.swingAttributes.capacityVerification === "NOT_VERIFIED" && (
                    <li>Weight capacity is marked Not Verified (excluded from strict weight queries).</li>
                  )}
                  {!form.swingAttributes.seats && <li>Missing seating capacity.</li>}
                  {!form.swingAttributes.overallWidth && <li>Missing overall dimensions.</li>}
                  {form.images.length === 0 && <li>Missing product images.</li>}
                </ul>
              </div>
            )}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#5B564E] mb-1">Swing Subtype</label>
              <select
                value={form.swingAttributes.swingSubtype}
                onChange={(e) =>
                  updateField("swingAttributes", {
                    ...form.swingAttributes!,
                    swingSubtype: e.target.value,
                  })
                }
                className="w-full border border-[#E5D9C9] rounded-lg px-3 py-2 text-sm"
              >
                <option value="TRADITIONAL">Traditional Swing</option>
                <option value="DECORATIVE">Decorative Swing</option>
                <option value="COCOON">Cocoon / Seating Swing</option>
                <option value="WITH_STAND">Swing with Stand</option>
                <option value="WITHOUT_STAND">Swing without Stand</option>
                <option value="HANGING">Hanging Swing</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#5B564E] mb-1">Seats</label>
              <input
                type="number"
                min={1}
                value={form.swingAttributes.seats}
                onChange={(e) =>
                  updateField("swingAttributes", {
                    ...form.swingAttributes!,
                    seats: e.target.value,
                  })
                }
                className="w-full border border-[#E5D9C9] rounded-lg px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#5B564E] mb-1">
                Max Supported Weight (kg)
              </label>
              <input
                type="number"
                min={0}
                value={form.swingAttributes.maxWeightKg}
                onChange={(e) =>
                  updateField("swingAttributes", {
                    ...form.swingAttributes!,
                    maxWeightKg: e.target.value,
                  })
                }
                className="w-full border border-[#E5D9C9] rounded-lg px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#5B564E] mb-1">
                Capacity Verification
              </label>
              <select
                value={form.swingAttributes.capacityVerification}
                onChange={(e) =>
                  updateField("swingAttributes", {
                    ...form.swingAttributes!,
                    capacityVerification: e.target.value,
                  })
                }
                className="w-full border border-[#E5D9C9] rounded-lg px-3 py-2 text-sm"
              >
                <option value="VERIFIED_MANUFACTURER">Verified by Manufacturer</option>
                <option value="VERIFIED_BUSINESS">Verified by Business</option>
                <option value="NOT_VERIFIED">Not Verified</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#5B564E] mb-1">Dimension Unit</label>
              <select
                value={form.swingAttributes.dimensionUnit}
                onChange={(e) =>
                  updateField("swingAttributes", {
                    ...form.swingAttributes!,
                    dimensionUnit: e.target.value,
                  })
                }
                className="w-full border border-[#E5D9C9] rounded-lg px-3 py-2 text-sm"
              >
                <option value="CM">CM</option>
                <option value="MM">MM</option>
                <option value="INCHES">INCHES</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#5B564E] mb-1">Overall Width</label>
              <input
                type="number"
                value={form.swingAttributes.overallWidth}
                onChange={(e) =>
                  updateField("swingAttributes", {
                    ...form.swingAttributes!,
                    overallWidth: e.target.value,
                  })
                }
                className="w-full border border-[#E5D9C9] rounded-lg px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#5B564E] mb-1">Overall Depth</label>
              <input
                type="number"
                value={form.swingAttributes.overallDepth}
                onChange={(e) =>
                  updateField("swingAttributes", {
                    ...form.swingAttributes!,
                    overallDepth: e.target.value,
                  })
                }
                className="w-full border border-[#E5D9C9] rounded-lg px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#5B564E] mb-1">Overall Height</label>
              <input
                type="number"
                value={form.swingAttributes.overallHeight}
                onChange={(e) =>
                  updateField("swingAttributes", {
                    ...form.swingAttributes!,
                    overallHeight: e.target.value,
                  })
                }
                className="w-full border border-[#E5D9C9] rounded-lg px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-5 pt-2 text-xs sm:text-sm">
            {[
              ["indoorSuitable", "Indoor Suitable"],
              ["balconySuitable", "Balcony Suitable"],
              ["terraceSuitable", "Terrace Suitable"],
              ["gardenSuitable", "Garden Suitable"],
              ["outdoorSuitable", "Outdoor Verified"],
              ["standIncluded", "Stand Included"],
              ["requiresMetalStand", "Requires Metal Stand"],
              ["requiresCeilingInstall", "Ceiling Install"],
              ["cushionIncluded", "Cushion Included"],
              ["backSupport", "Back Support"],
              ["armrest", "Armrest"],
              ["ergonomicDesign", "Ergonomic"],
              ["isFeaturedRec", "Featured Rec"],
              ["excludeFromRec", "Exclude from Rec"],
            ].map(([key, label]) => (
              <label key={key} className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(
                    form.swingAttributes![key as keyof typeof form.swingAttributes]
                  )}
                  onChange={(e) =>
                    updateField("swingAttributes", {
                      ...form.swingAttributes!,
                      [key]: e.target.checked,
                    })
                  }
                  className="w-4 h-4 accent-[#203B29]"
                />
                <span>{label}</span>
              </label>
            ))}
          </div>
        </section>
      )}
    </form>
  );
}

