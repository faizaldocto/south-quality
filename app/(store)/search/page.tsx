import type { Metadata } from "next";
import Link from "next/link";
import { Search } from "lucide-react";
import { db } from "@/lib/db";
import { ProductCard } from "@/components/store/ProductCard";
import type { ProductCard as ProductCardType } from "@/types";
import type { Prisma } from "@prisma/client";

export const metadata: Metadata = {
  title: "Search | South Quality Cane Furniture",
};

interface SearchPageProps {
  searchParams: Promise<{ q?: string; page?: string }>;
}

const PAGE_SIZE = 12;

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const { q, page: pageStr } = await searchParams;
  const query = q?.trim() ?? "";
  const page = Math.max(1, parseInt(pageStr ?? "1", 10));
  const skip = (page - 1) * PAGE_SIZE;

  const where: Prisma.ProductWhereInput = {
    status: { notIn: ["DRAFT", "ARCHIVED", "INACTIVE"] },
    ...(query && {
      OR: [
        { name: { contains: query } },
        { shortDescription: { contains: query } },
        { description: { contains: query } },
        { material: { contains: query } },
        { caneType: { contains: query } },
        { category: { name: { contains: query } } },
      ],
    }),
  };

  const [products, total] = await Promise.all([
    query
      ? db.product.findMany({
          where,
          skip,
          take: PAGE_SIZE,
          orderBy: { avgRating: "desc" },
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
        })
      : [],
    query ? db.product.count({ where }) : 0,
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
    category: p.category ?? undefined,
    reviewCount: p.reviewCount,
    avgRating: Number(p.avgRating),
    inStock: p.status !== "OUT_OF_STOCK",
    isFeatured: p.isFeatured,
    isNewArrival: p.isNewArrival,
    isBestSeller: p.isBestSeller,
    lowestVariantPrice: p.variants[0]?.regularPrice
      ? Number(p.variants[0].regularPrice)
      : undefined,
  }));

  return (
    <div className="bg-ivory-50 min-h-screen">
      {/* Header */}
      <div className="bg-forest-900 text-ivory-100 py-10">
        <div className="container-site">
          <h1 className="font-playfair text-3xl md:text-4xl font-bold mb-4">
            Search Products
          </h1>
          <form method="GET" action="/search" className="max-w-xl">
            <div className="flex gap-3">
              <input
                name="q"
                defaultValue={query}
                type="search"
                placeholder="Sofa set, swing, easy chair…"
                className="flex-1 rounded-xl px-4 py-3 text-cane-900 placeholder:text-cane-400 focus:outline-none focus:ring-2 focus:ring-cane-300 text-sm"
                autoFocus
              />
              <button
                type="submit"
                className="bg-cane-600 hover:bg-cane-700 text-white px-6 py-3 rounded-xl font-semibold transition-colors text-sm"
              >
                Search
              </button>
            </div>
          </form>
        </div>
      </div>

      <div className="container-site py-10">
        {!query ? (
          <EmptyQuery />
        ) : mapped.length === 0 ? (
          <NoResults query={query} />
        ) : (
          <>
            <p className="text-sm text-cane-500 mb-6">
              {total} result{total !== 1 ? "s" : ""} for &ldquo;{query}&rdquo;
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {mapped.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>

            {totalPages > 1 && (
              <nav
                className="flex justify-center gap-2 mt-10"
                aria-label="Pagination"
              >
                {page > 1 && (
                  <Link
                    href={`/search?q=${encodeURIComponent(query)}&page=${page - 1}`}
                    className="px-4 py-2 rounded-lg border border-cane-200 text-cane-700 hover:bg-ivory-100 text-sm transition-colors"
                  >
                    ← Prev
                  </Link>
                )}
                <span className="px-4 py-2 text-sm text-cane-600">
                  Page {page} of {totalPages}
                </span>
                {page < totalPages && (
                  <Link
                    href={`/search?q=${encodeURIComponent(query)}&page=${page + 1}`}
                    className="px-4 py-2 rounded-lg border border-cane-200 text-cane-700 hover:bg-ivory-100 text-sm transition-colors"
                  >
                    Next →
                  </Link>
                )}
              </nav>
            )}
          </>
        )}
      </div>
    </div>
  );
}

function EmptyQuery() {
  const suggestions = [
    "Sofa set",
    "Swing chair",
    "Easy chair",
    "Baby cradle",
    "Laundry basket",
    "Mooda",
  ];
  return (
    <div className="max-w-lg">
      <p className="text-cane-600 mb-6">
        Search for handmade cane and bamboo furniture.
      </p>
      <div>
        <p className="text-sm font-semibold text-cane-700 mb-3">
          Popular searches:
        </p>
        <div className="flex flex-wrap gap-2">
          {suggestions.map((s) => (
            <Link
              key={s}
              href={`/search?q=${encodeURIComponent(s)}`}
              className="px-4 py-2 rounded-full border border-cane-200 text-sm text-cane-700 hover:bg-ivory-200 hover:border-cane-300 transition-colors"
            >
              {s}
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}

function NoResults({ query }: { query: string }) {
  return (
    <div className="text-center py-16">
      <div className="flex justify-center mb-4 text-cane-300">
        <Search size={48} strokeWidth={1.5} />
      </div>
      <h2 className="font-playfair text-xl font-semibold text-cane-900 mb-2">
        No results for &ldquo;{query}&rdquo;
      </h2>
      <p className="text-cane-500 mb-6">
        Try a different keyword, or browse all products.
      </p>
      <div className="flex gap-3 justify-center">
        <Link
          href="/products"
          className="bg-forest-700 text-white px-6 py-2.5 rounded-lg font-medium hover:bg-forest-800 transition-colors"
        >
          Browse All Products
        </Link>
        <a
          href="https://wa.me/919751141124"
          target="_blank"
          rel="noopener noreferrer"
          className="border border-green-500 text-green-700 px-6 py-2.5 rounded-lg font-medium hover:bg-green-50 transition-colors"
        >
          Ask on WhatsApp
        </a>
      </div>
    </div>
  );
}
