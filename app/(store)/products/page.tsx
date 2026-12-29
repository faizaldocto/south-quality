import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { Armchair } from "lucide-react";
import { db } from "@/lib/db";
import type { Prisma } from "@prisma/client";
import { ProductCard } from "@/components/store/ProductCard";
import { ProductFilters } from "@/components/store/ProductFilters";
import { MobileProductFilters } from "@/components/store/MobileProductFilters";
import { SortSelect } from "@/components/product/SortSelect";
import type { ProductCard as ProductCardType } from "@/types";

export const metadata: Metadata = {
  title: "All Products | South Quality Cane Furniture",
  description:
    "Browse our complete collection of handmade cane and bamboo furniture. Sofa sets, swings, easy chairs, cradles and more — crafted in Tamil Nadu.",
};

interface SearchParams {
  category?: string;
  sort?: string;
  minPrice?: string;
  maxPrice?: string;
  page?: string;
  q?: string;
  [key: string]: string | undefined;
}

const PAGE_SIZE = 12;

const SORT_OPTIONS = [
  { label: "Featured", value: "featured" },
  { label: "Newest", value: "newest" },
  { label: "Price: Low to High", value: "price_asc" },
  { label: "Price: High to Low", value: "price_desc" },
  { label: "Name: A–Z", value: "name_asc" },
];

async function getProducts(params: SearchParams) {
  const page = Math.max(1, parseInt(params.page ?? "1", 10));
  const skip = (page - 1) * PAGE_SIZE;

  const categorySlug = params.category;
  const minPrice = params.minPrice ? parseFloat(params.minPrice) : undefined;
  const maxPrice = params.maxPrice ? parseFloat(params.maxPrice) : undefined;
  const search = params.q?.trim();
  const sort = params.sort ?? "featured";

  const orderBy = (() => {
    switch (sort) {
      case "newest":
        return { createdAt: "desc" as const };
      case "price_asc":
        return { regularPrice: "asc" as const };
      case "price_desc":
        return { regularPrice: "desc" as const };
      case "name_asc":
        return { name: "asc" as const };
      default:
        return { isFeatured: "desc" as const };
    }
  })();

  const where: Prisma.ProductWhereInput = {
    status: { notIn: ["DRAFT", "ARCHIVED", "INACTIVE"] },
  };
  if (categorySlug) where.category = { slug: categorySlug };
  if (minPrice !== undefined || maxPrice !== undefined) {
    where.regularPrice = {};
    if (minPrice !== undefined) (where.regularPrice as Prisma.DecimalFilter).gte = minPrice;
    if (maxPrice !== undefined) (where.regularPrice as Prisma.DecimalFilter).lte = maxPrice;
  }
  if (search) {
    where.OR = [
      { name: { contains: search } },
      { shortDescription: { contains: search } },
    ];
  }

  const [products, total, categories] = await Promise.all([
    db.product.findMany({
      where,
      orderBy,
      skip,
      take: PAGE_SIZE,
      select: {
        id: true,
        name: true,
        slug: true,
        shortDescription: true,
        regularPrice: true,
        salePrice: true,
        status: true,
        isFeatured: true,
        isBestSeller: true,
        isNewArrival: true,
        avgRating: true,
        reviewCount: true,
        images: {
          where: { isMain: true },
          take: 1,
          select: { url: true, altText: true },
        },
        category: { select: { name: true, slug: true } },
        variants: {
          where: { isActive: true },
          take: 1,
          select: { regularPrice: true },
          orderBy: { regularPrice: "asc" },
        },
      },
    }),
    db.product.count({ where }),
    db.category.findMany({
      where: { isActive: true, parentId: null },
      orderBy: { sortOrder: "asc" },
      select: { id: true, name: true, slug: true, image: true },
    }),
  ]);

  const totalPages = Math.ceil(total / PAGE_SIZE);

  const mapped: ProductCardType[] = products.map((p) => ({
    id: p.id,
    name: p.name,
    slug: p.slug,
    shortDescription: p.shortDescription ?? "",
    regularPrice: Number(p.regularPrice),
    salePrice: p.salePrice ? Number(p.salePrice) : undefined,
    primaryImage: p.images[0]
      ? { url: p.images[0].url, alt: p.images[0].altText ?? p.name }
      : undefined,
    category: p.category
      ? { name: p.category.name, slug: p.category.slug }
      : undefined,
    reviewCount: p.reviewCount,
    avgRating: Number(p.avgRating),
    inStock: p.status !== "OUT_OF_STOCK",
    isFeatured: p.isFeatured,
    isNewArrival: p.isNewArrival,
    isBestSeller: p.isBestSeller,
    lowestVariantPrice:
      p.variants[0]?.regularPrice ? Number(p.variants[0].regularPrice) : undefined,
  }));

  return { products: mapped, total, totalPages, page, categories };
}

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const { products, total, totalPages, page, categories } =
    await getProducts(params);

  const activeCategorySlug = params.category;
  const activeSort = params.sort ?? "featured";

  return (
    <div className="bg-ivory-50 min-h-screen">
      {/* Page header */}
      <div className="bg-forest-900 text-ivory-100 py-10">
        <div className="container-site">
          <nav className="text-sm text-ivory-300 mb-3">
            <Link href="/" className="hover:text-ivory-100 transition-colors">
              Home
            </Link>
            {" / "}
            <span className="text-ivory-100">Products</span>
            {activeCategorySlug && (
              <>
                {" / "}
                <span className="capitalize">
                  {categories.find((c) => c.slug === activeCategorySlug)
                    ?.name ?? activeCategorySlug}
                </span>
              </>
            )}
          </nav>
          <h1 className="font-playfair text-3xl md:text-4xl font-bold">
            {activeCategorySlug
              ? (categories.find((c) => c.slug === activeCategorySlug)?.name ??
                "Products")
              : "All Products"}
          </h1>
          <p className="mt-2 text-ivory-300">
            {total > 0
              ? `${total} handcrafted piece${total !== 1 ? "s" : ""} available`
              : "Browse our collection of handmade cane furniture"}
          </p>
        </div>
      </div>

      <div className="container-site py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Desktop Sidebar filters */}
          <aside className="hidden lg:block lg:w-64 flex-shrink-0">
            <Suspense fallback={<div className="skeleton h-96 rounded-xl" />}>
              <ProductFilters
                categories={categories.map((c) => ({
                  id: c.id,
                  name: c.name,
                  slug: c.slug,
                  icon: null,
                }))}
                activeCategorySlug={activeCategorySlug}
                activeSort={activeSort}
                sortOptions={SORT_OPTIONS}
                currentParams={params}
              />
            </Suspense>
          </aside>

          {/* Product grid */}
          <main className="flex-1 min-w-0">
            {/* Compact Mobile & Tablet Filter Bar */}
            <MobileProductFilters
              categories={categories.map((c) => ({
                id: c.id,
                name: c.name,
                slug: c.slug,
              }))}
              activeCategorySlug={activeCategorySlug}
              currentParams={params}
            />

            <div className="flex items-center justify-between mb-4 lg:mb-6 gap-4">
              <span className="text-xs sm:text-sm text-cane-600">
                {total === 0
                  ? "No products found"
                  : `Showing ${(page - 1) * PAGE_SIZE + 1}–${Math.min(page * PAGE_SIZE, total)} of ${total}`}
              </span>
              <div className="lg:hidden">
                <SortSelect
                  options={SORT_OPTIONS}
                  value={activeSort}
                  currentParams={params}
                />
              </div>
            </div>

            {activeCategorySlug === "swings" && (
              <div className="mb-5 bg-[#EFE3D3] border border-[#D9B78D] rounded-xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <p className="font-playfair font-bold text-forest-800 text-base sm:text-lg">
                    Not Sure Which Swing Is Right for You?
                  </p>
                  <p className="text-xs sm:text-sm text-cane-700">
                    Answer a few simple questions and discover the perfect swing for your home.
                  </p>
                </div>
                <Link
                  href="/find-your-swing"
                  className="inline-flex items-center justify-center px-4 py-2 rounded-lg bg-forest-700 hover:bg-forest-800 text-white text-xs sm:text-sm font-semibold shrink-0"
                >
                  Find My Perfect Swing →
                </Link>
              </div>
            )}

            {products.length === 0 ? (
              <EmptyState searchQuery={params.q} />
            ) : (
              <>
                <div className="grid grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 gap-3 sm:gap-5 lg:gap-6">
                  {products.map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>

                {totalPages > 1 && (
                  <Pagination
                    page={page}
                    totalPages={totalPages}
                    params={params}
                  />
                )}
              </>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}

function EmptyState({ searchQuery }: { searchQuery?: string }) {
  return (
    <div className="text-center py-20">
      <div className="flex justify-center mb-4 text-cane-300">
        <Armchair size={52} strokeWidth={1.5} />
      </div>
      <h3 className="font-playfair text-xl font-semibold text-forest-800 mb-2">
        {searchQuery ? `No results for "${searchQuery}"` : "No products found"}
      </h3>
      <p className="text-cane-600 mb-6">
        {searchQuery
          ? "Try different keywords or browse all categories."
          : "Try removing some filters to see more products."}
      </p>
      <Link
        href="/products"
        className="inline-flex items-center gap-2 bg-forest-700 text-white px-6 py-2.5 rounded-lg hover:bg-forest-800 transition-colors font-medium"
      >
        View All Products
      </Link>
    </div>
  );
}



function Pagination({
  page,
  totalPages,
  params,
}: {
  page: number;
  totalPages: number;
  params: SearchParams;
}) {
  const buildHref = (p: number) => {
    const q = new URLSearchParams();
    if (params.category) q.set("category", params.category);
    if (params.sort) q.set("sort", params.sort);
    if (params.minPrice) q.set("minPrice", params.minPrice);
    if (params.maxPrice) q.set("maxPrice", params.maxPrice);
    if (params.q) q.set("q", params.q);
    q.set("page", String(p));
    return `/products?${q.toString()}`;
  };

  const pages = Array.from({ length: totalPages }, (_, i) => i + 1).filter(
    (p) =>
      p === 1 || p === totalPages || (p >= page - 2 && p <= page + 2),
  );

  return (
    <nav
      className="flex items-center justify-center gap-2 mt-10"
      aria-label="Pagination"
    >
      {page > 1 && (
        <Link
          href={buildHref(page - 1)}
          className="px-3 py-2 rounded-lg border border-cane-200 text-cane-700 hover:bg-ivory-100 transition-colors text-sm"
        >
          ← Prev
        </Link>
      )}

      {pages.map((p, idx) => {
        const prev = pages[idx - 1];
        const showEllipsis = prev !== undefined && p - prev > 1;
        return (
          <span key={p} className="flex items-center gap-2">
            {showEllipsis && <span className="text-cane-400 px-1">…</span>}
            <Link
              href={buildHref(p)}
              className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                p === page
                  ? "bg-forest-700 text-white"
                  : "border border-cane-200 text-cane-700 hover:bg-ivory-100"
              }`}
              aria-current={p === page ? "page" : undefined}
            >
              {p}
            </Link>
          </span>
        );
      })}

      {page < totalPages && (
        <Link
          href={buildHref(page + 1)}
          className="px-3 py-2 rounded-lg border border-cane-200 text-cane-700 hover:bg-ivory-100 transition-colors text-sm"
        >
          Next →
        </Link>
      )}
    </nav>
  );
}
