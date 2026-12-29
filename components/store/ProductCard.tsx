import Image from "next/image";
import Link from "next/link";
import { Armchair } from "lucide-react";
import { WishlistButton } from "@/components/store/WishlistButton";
import type { ProductCard as ProductCardType } from "@/types";

function StarRating({ rating, count }: { rating: number; count: number }) {
  const full = Math.floor(rating);
  const half = rating - full >= 0.5;
  return (
    <div className="flex items-center gap-1">
      <div className="flex text-amber-400 text-sm">
        {Array.from({ length: 5 }, (_, i) => (
          <span key={i}>
            {i < full ? "★" : i === full && half ? "⯨" : "☆"}
          </span>
        ))}
      </div>
      <span className="text-xs text-cane-500">({count})</span>
    </div>
  );
}

export function ProductCard({ product }: { product: ProductCardType }) {
  const displayPrice = product.lowestVariantPrice ?? product.regularPrice;
  const hasDiscount =
    product.salePrice !== undefined && product.regularPrice > product.salePrice;
  const discountPct = hasDiscount
    ? Math.round(
        ((product.regularPrice - product.salePrice!) / product.regularPrice) *
          100,
      )
    : 0;

  return (
    <article className="product-card group bg-white rounded-xl border border-cane-200/70 overflow-hidden flex flex-col">
      {/* Image */}
      <div className="relative aspect-square bg-[#F6F0E6] overflow-hidden">
        <Link href={`/products/${product.slug}`} tabIndex={-1} className="block w-full h-full">
          {product.primaryImage ? (
            <Image
              src={product.primaryImage.url}
              alt={product.primaryImage.alt}
              fill
              className="object-contain p-2 group-hover:scale-105 transition-transform duration-500"
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            />
          ) : (
            <div className="flex items-center justify-center h-full text-cane-300">
              <Armchair size={44} strokeWidth={1.5} />
            </div>
          )}
        </Link>

        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5">
          {!product.inStock && (
            <span className="bg-cane-700 text-white text-xs font-semibold px-2 py-0.5 rounded-full">
              Out of Stock
            </span>
          )}
          {product.isNewArrival && product.inStock && (
            <span className="bg-forest-600 text-white text-xs font-semibold px-2 py-0.5 rounded-full">
              New Arrival
            </span>
          )}
          {product.isBestSeller && (
            <span className="bg-amber-500 text-white text-xs font-semibold px-2 py-0.5 rounded-full">
              Best Seller
            </span>
          )}
          {hasDiscount && (
            <span className="bg-red-500 text-white text-xs font-semibold px-2 py-0.5 rounded-full">
              -{discountPct}%
            </span>
          )}
        </div>

        {/* Wishlist */}
        <div className="absolute top-3 right-3">
          <WishlistButton productId={product.id} />
        </div>
      </div>

      {/* Info */}
      <div className="p-3 sm:p-4 flex flex-col flex-1">
        {product.category && (
          <Link
            href={`/products?category=${product.category.slug}`}
            className="hidden lg:inline-block text-xs font-medium text-forest-600 uppercase tracking-wide hover:text-forest-800 transition-colors"
          >
            {product.category.name}
          </Link>
        )}

        <Link href={`/products/${product.slug}`}>
          <h3 className="lg:mt-1 font-playfair text-sm sm:text-base font-semibold text-cane-900 leading-snug hover:text-forest-700 transition-colors line-clamp-2">
            {product.name}
          </h3>
        </Link>

        {product.shortDescription && (
          <p className="hidden lg:line-clamp-2 mt-1 text-sm text-cane-500">
            {product.shortDescription}
          </p>
        )}

        {product.avgRating > 0 && product.reviewCount > 0 && (
          <div className="hidden lg:block mt-2">
            <StarRating
              rating={product.avgRating}
              count={product.reviewCount}
            />
          </div>
        )}

        <div className="mt-auto pt-2.5 flex items-center justify-between gap-2">
          <div className="flex items-baseline gap-1.5 flex-wrap">
            <span className="text-sm sm:text-base font-bold text-forest-700">
              ₹{displayPrice.toLocaleString("en-IN")}
            </span>
            {hasDiscount && (
              <span className="text-xs text-cane-400 line-through">
                ₹{product.regularPrice.toLocaleString("en-IN")}
              </span>
            )}
          </div>

          <Link
            href={`/products/${product.slug}`}
            className={`hidden lg:inline-flex flex-shrink-0 px-3.5 py-1.5 rounded-lg text-xs font-medium transition-all opacity-0 group-hover:opacity-100 ${
              product.inStock
                ? "bg-forest-700 text-white hover:bg-forest-800"
                : "bg-cane-100 text-cane-400 cursor-not-allowed pointer-events-none"
            }`}
          >
            {product.inStock ? "View Details" : "Notify Me"}
          </Link>
        </div>
      </div>
    </article>
  );
}
