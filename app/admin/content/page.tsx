import Link from "next/link";
import { db } from "@/lib/db";
import { ExternalLink, SlidersHorizontal } from "lucide-react";

export const dynamic = "force-dynamic";

const STORE_PAGES = [
  { title: "Homepage", path: "/", desc: "Hero banner, furniture range, carousel & reviews" },
  { title: "All Products", path: "/products", desc: "Product catalog with category & sort filters" },
  { title: "About Us", path: "/about", desc: "Workshop story, craftsmanship & values" },
  { title: "Contact Us", path: "/contact", desc: "WhatsApp enquiry form & workshop address" },
  { title: "Delivery Information", path: "/delivery", desc: "ST Courier timelines & South India states" },
  { title: "FAQ", path: "/faq", desc: "Frequently asked questions" },
  { title: "Return Policy", path: "/returns", desc: "7-day return & refund terms" },
];

export default async function AdminContentPage() {
  const categories = await db.category.findMany({
    include: { _count: { select: { products: true } } },
    orderBy: { sortOrder: "asc" },
  });

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#203B29]">Storefront Content</h1>
          <p className="text-sm text-[#77736B] mt-1">
            Manage homepage carousel visibility, inspect categories, and preview storefront pages.
          </p>
        </div>
        <Link
          href="/admin/products"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#203B29] hover:bg-[#172C1E] text-white text-sm font-medium"
        >
          <SlidersHorizontal size={16} />
          Manage Homepage Carousel
        </Link>
      </div>

      {/* Categories */}
      <div className="bg-white rounded-xl border border-[#E5D9C9] p-5">
        <h2 className="font-display text-lg font-semibold text-[#203B29] mb-4">
          Active Categories ({categories.length})
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {categories.map((c) => (
            <div
              key={c.id}
              className="p-3.5 rounded-lg border border-[#EFE3D3] bg-[#FAF6F0]/60 flex items-center justify-between"
            >
              <div>
                <div className="font-medium text-[#203B29] text-sm">{c.name}</div>
                <div className="text-xs text-[#77736B]">/{c.slug}</div>
              </div>
              <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-[#EFE3D3] text-[#203B29]">
                {c._count.products}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Storefront Pages */}
      <div className="bg-white rounded-xl border border-[#E5D9C9] p-5">
        <h2 className="font-display text-lg font-semibold text-[#203B29] mb-4">
          Storefront Pages
        </h2>
        <div className="divide-y divide-[#EFE3D3]">
          {STORE_PAGES.map((p) => (
            <div key={p.path} className="py-3 flex items-center justify-between gap-4">
              <div>
                <div className="font-medium text-[#203B29] text-sm">{p.title}</div>
                <div className="text-xs text-[#77736B]">{p.desc}</div>
              </div>
              <Link
                href={p.path}
                target="_blank"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E5D9C9] hover:bg-[#EFE3D3] text-xs font-medium text-[#203B29] shrink-0"
              >
                Open <ExternalLink size={12} />
              </Link>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
