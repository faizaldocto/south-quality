import type { Metadata } from "next";
import Link from "next/link";
import { db } from "@/lib/db";
import { ArrowRight } from "lucide-react";

export const metadata: Metadata = {
  title: "Categories | South Quality Cane Furniture",
  description: "Browse all handcrafted cane and bamboo furniture categories.",
};

export const dynamic = "force-dynamic";

export default async function CategoriesPage() {
  const categories = await db.category.findMany({
    where: { isActive: true },
    include: {
      _count: {
        select: { products: { where: { status: "ACTIVE" } } },
      },
    },
    orderBy: { sortOrder: "asc" },
  });

  return (
    <div className="bg-ivory-50 min-h-screen py-10 md:py-14">
      <div className="container-site space-y-8">
        <div>
          <h1 className="font-playfair text-3xl sm:text-4xl font-bold text-forest-800">
            Furniture Categories
          </h1>
          <p className="text-sm sm:text-base text-cane-600 mt-1.5">
            Explore our handcrafted cane and bamboo collections by category.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={`/products?category=${cat.slug}`}
              className="group bg-white rounded-2xl border border-cane-100 p-6 shadow-xs hover:shadow-md hover:border-cane-200 transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-3 mb-2">
                  <h2 className="font-playfair text-xl font-bold text-forest-800 group-hover:text-[#B88753] transition-colors">
                    {cat.name}
                  </h2>
                  <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-[#EFE3D3] text-forest-800">
                    {cat._count.products} items
                  </span>
                </div>
                {cat.description && (
                  <p className="text-sm text-cane-600 leading-relaxed">
                    {cat.description}
                  </p>
                )}
              </div>

              <div className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-forest-700 group-hover:translate-x-1 transition-transform">
                Browse {cat.name}
                <ArrowRight size={15} />
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
