import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Heart, ArrowLeft } from "lucide-react";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { ProductCard } from "@/components/store/ProductCard";
import type { ProductCard as ProductCardType } from "@/types";

export const metadata: Metadata = {
  title: "My Wishlist | South Quality Cane Furniture",
};

export const dynamic = "force-dynamic";

export default async function WishlistPage() {
  const session = await auth();
  if (!session?.user) {
    redirect("/auth/login?callbackUrl=/account/wishlist");
  }

  const wishlistItems = await db.wishlistItem.findMany({
    where: { userId: session.user.id },
    include: {
      product: {
        include: {
          images: { where: { isMain: true }, take: 1 },
          category: { select: { name: true, slug: true } },
        },
      },
    },
    orderBy: { addedAt: "desc" },
  });

  const products: ProductCardType[] = wishlistItems
    .filter((w) => w.product.status !== "ARCHIVED" && w.product.status !== "DRAFT")
    .map((w) => ({
      id: w.product.id,
      name: w.product.name,
      slug: w.product.slug,
      shortDescription: w.product.shortDescription ?? "",
      regularPrice: Number(w.product.regularPrice),
      salePrice: w.product.salePrice ? Number(w.product.salePrice) : undefined,
      primaryImage: w.product.images[0]
        ? { url: w.product.images[0].url, alt: w.product.images[0].altText ?? w.product.name }
        : undefined,
      category: w.product.category ?? undefined,
      inStock: w.product.status !== "OUT_OF_STOCK",
      isFeatured: w.product.isFeatured,
      isBestSeller: w.product.isBestSeller,
      isNewArrival: w.product.isNewArrival,
      avgRating: Number(w.product.avgRating),
      reviewCount: w.product.reviewCount,
    }));

  return (
    <div className="bg-ivory-50 min-h-screen py-8 md:py-12">
      <div className="container-site space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <Link
              href="/account"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-forest-700 hover:underline mb-2"
            >
              <ArrowLeft size={13} /> Back to My Account
            </Link>
            <h1 className="font-playfair text-3xl font-bold text-forest-800 flex items-center gap-2.5">
              <Heart size={24} className="text-red-500 fill-red-500" />
              My Wishlist ({products.length})
            </h1>
          </div>
          <Link
            href="/products"
            className="text-sm font-medium text-forest-700 hover:underline"
          >
            Browse All Products →
          </Link>
        </div>

        {products.length === 0 ? (
          <div className="bg-white rounded-2xl border border-cane-100 p-12 text-center max-w-lg mx-auto space-y-4">
            <Heart size={36} className="text-cane-300 mx-auto" />
            <h2 className="font-playfair text-xl font-semibold text-cane-900">
              Your wishlist is empty
            </h2>
            <p className="text-sm text-cane-500">
              Tap the heart icon on any furniture piece to save it for later.
            </p>
            <Link
              href="/products"
              className="inline-block bg-forest-700 hover:bg-forest-800 text-white px-6 py-2.5 rounded-xl text-sm font-semibold"
            >
              Explore Furniture
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
