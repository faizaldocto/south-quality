import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { MessageCircle, Leaf, Truck, RotateCcw } from "lucide-react";
import { db } from "@/lib/db";
import { AddToCartButton } from "@/components/store/AddToCartButton";
import { ProductGallery } from "@/components/store/ProductGallery";
import { ProductCard } from "@/components/store/ProductCard";
import type { ProductCard as ProductCardType } from "@/types";

interface PageProps {
  params: Promise<{ slug: string }>;
}

async function getProduct(slug: string) {
  return db.product.findFirst({
    where: {
      slug,
      status: { notIn: ["DRAFT", "ARCHIVED", "INACTIVE"] },
    },
    include: {
      images: { orderBy: [{ isMain: "desc" }, { sortOrder: "asc" }] },
      category: { select: { name: true, slug: true } },
      variants: {
        where: { isActive: true },
        orderBy: { sortOrder: "asc" },
      },
      specifications: { orderBy: { sortOrder: "asc" } },
      measurements: true,
      reviews: {
        where: { status: "APPROVED" },
        orderBy: { createdAt: "desc" },
        take: 5,
        include: {
          user: { select: { name: true } },
        },
      },
    },
  });
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) return { title: "Product Not Found" };

  return {
    title: `${product.metaTitle ?? product.name} | South Quality Cane Furniture`,
    description:
      product.metaDescription ?? product.shortDescription ?? undefined,
    openGraph: {
      images: product.images[0]?.url ? [product.images[0].url] : [],
    },
  };
}

export default async function ProductDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) notFound();

  const regularPrice = Number(product.regularPrice);
  const salePrice = product.salePrice ? Number(product.salePrice) : undefined;
  const displayPrice = salePrice ?? regularPrice;
  const hasDiscount = salePrice !== undefined && regularPrice > salePrice;
  const discountPct = hasDiscount
    ? Math.round(((regularPrice - salePrice!) / regularPrice) * 100)
    : 0;

  const avgRating = Number(product.avgRating);
  const inStock = product.status !== "OUT_OF_STOCK";

  const relatedRaw = await db.product.findMany({
    where: {
      id: { not: product.id },
      status: { notIn: ["DRAFT", "ARCHIVED", "INACTIVE"] },
      ...(product.categoryId ? { categoryId: product.categoryId } : {}),
    },
    include: {
      images: { where: { isMain: true }, take: 1 },
      category: { select: { name: true, slug: true } },
    },
    orderBy: [{ isFeatured: "desc" }, { salesCount: "desc" }, { createdAt: "desc" }],
    take: 4,
  });

  const relatedProducts: ProductCardType[] = relatedRaw.map((p) => ({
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
    inStock: p.status !== "OUT_OF_STOCK",
    isFeatured: p.isFeatured,
    isBestSeller: p.isBestSeller,
    isNewArrival: p.isNewArrival,
    avgRating: Number(p.avgRating),
    reviewCount: p.reviewCount,
  }));

  return (
    <div className="bg-ivory-50">
      {/* Breadcrumb */}
      <div className="bg-white border-b border-cane-100">
        <div className="container-site py-3">
          <nav className="text-sm text-cane-500 flex items-center gap-1.5 flex-wrap">
            <Link href="/" className="hover:text-forest-700 transition-colors">
              Home
            </Link>
            <span>/</span>
            <Link
              href="/products"
              className="hover:text-forest-700 transition-colors"
            >
              Products
            </Link>
            {product.category && (
              <>
                <span>/</span>
                <Link
                  href={`/products?category=${product.category.slug}`}
                  className="hover:text-forest-700 transition-colors"
                >
                  {product.category.name}
                </Link>
              </>
            )}
            <span>/</span>
            <span className="text-cane-800 font-medium truncate max-w-[200px]">
              {product.name}
            </span>
          </nav>
        </div>
      </div>

      <div className="container-site py-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Gallery */}
          <ProductGallery
            images={product.images.map((img) => ({
              url: img.url,
              alt: img.altText ?? product.name,
            }))}
          />

          {/* Info panel */}
          <div>
            {product.category && (
              <Link
                href={`/products?category=${product.category.slug}`}
                className="text-xs font-semibold uppercase tracking-widest text-forest-600 hover:text-forest-800 transition-colors"
              >
                {product.category.name}
              </Link>
            )}

            <h1 className="font-playfair text-3xl md:text-4xl font-bold text-cane-900 mt-2 leading-tight">
              {product.name}
            </h1>

            {/* Rating */}
            {avgRating > 0 && product.reviewCount > 0 && (
              <div className="flex items-center gap-2 mt-3">
                <div className="flex text-amber-400">
                  {Array.from({ length: 5 }, (_, i) => (
                    <span key={i}>
                      {i < Math.round(avgRating) ? "★" : "☆"}
                    </span>
                  ))}
                </div>
                <span className="text-sm text-cane-600">
                  {avgRating.toFixed(1)} ({product.reviewCount} review
                  {product.reviewCount !== 1 ? "s" : ""})
                </span>
              </div>
            )}

            {/* Price */}
            <div className="mt-4 flex items-baseline gap-3">
              <span className="text-3xl font-bold text-cane-900">
                ₹{displayPrice.toLocaleString("en-IN")}
              </span>
              {hasDiscount && (
                <>
                  <span className="text-xl text-cane-400 line-through">
                    ₹{regularPrice.toLocaleString("en-IN")}
                  </span>
                  <span className="bg-red-100 text-red-700 text-sm font-semibold px-2 py-0.5 rounded-full">
                    Save {discountPct}%
                  </span>
                </>
              )}
            </div>

            {/* Short description */}
            {product.shortDescription && (
              <p className="mt-4 text-cane-600 leading-relaxed">
                {product.shortDescription}
              </p>
            )}

            {/* Variants */}
            {product.variants.length > 0 && (
              <div className="mt-6">
                <h3 className="text-sm font-semibold text-cane-800 mb-2">
                  Available Options
                </h3>
                <div className="flex flex-wrap gap-2">
                  {product.variants.map((v) => (
                    <label key={v.id} className="cursor-pointer">
                      <input
                        type="radio"
                        name="variant"
                        value={v.id}
                        className="sr-only peer"
                      />
                      <span className="inline-flex items-center gap-1.5 border border-cane-200 peer-checked:border-forest-600 peer-checked:bg-forest-50 rounded-lg px-3 py-2 text-sm text-cane-700 peer-checked:text-forest-800 hover:border-forest-400 transition-colors">
                        {v.name}
                        {Number(v.regularPrice) !== regularPrice && (
                          <span className="text-cane-500">
                            {" "}
                            (₹{Number(v.regularPrice).toLocaleString("en-IN")})
                          </span>
                        )}
                      </span>
                    </label>
                  ))}
                </div>
              </div>
            )}

            {/* Stock status */}
            <div className="mt-4">
              {inStock ? (
                <span className="inline-flex items-center gap-1.5 text-sm text-forest-700 font-medium">
                  <span className="w-2 h-2 rounded-full bg-forest-500 inline-block" />
                  In Stock — Ready to dispatch
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 text-sm text-cane-500 font-medium">
                  <span className="w-2 h-2 rounded-full bg-cane-400 inline-block" />
                  Currently out of stock
                </span>
              )}
            </div>

            {/* CTA buttons */}
            <div className="mt-6 flex flex-col sm:flex-row gap-3">
              <AddToCartButton
                productId={product.id}
                productName={product.name}
                inStock={inStock}
              />
              <a
                href={`https://wa.me/919751141124?text=${encodeURIComponent(
                  `Hi! I'm interested in: ${product.name} (₹${displayPrice.toLocaleString("en-IN")}). Please share more details.`,
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 flex items-center justify-center gap-2 border-2 border-green-500 text-green-700 hover:bg-green-50 py-3 px-6 rounded-xl font-semibold transition-colors"
              >
                <MessageCircle size={18} /> Ask on WhatsApp
              </a>
            </div>

            {/* Trust badges */}
            <div className="mt-6 grid grid-cols-3 gap-3">
              {[
                { icon: Leaf, text: "100% Natural Materials" },
                { icon: Truck, text: "Ships via ST Courier" },
                { icon: RotateCcw, text: "Easy Returns" },
              ].map((badge) => {
                const Icon = badge.icon;
                return (
                  <div
                    key={badge.text}
                    className="text-center p-3 bg-white rounded-xl border border-cane-100 shadow-sm"
                  >
                    <div className="flex justify-center mb-1.5 text-forest-700">
                      <Icon size={20} strokeWidth={1.7} />
                    </div>
                    <div className="text-xs text-cane-600 font-medium leading-tight">
                      {badge.text}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Details section */}
        <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-8">
          {product.description && (
            <div className="md:col-span-2">
              <h2 className="font-playfair text-2xl font-semibold text-cane-900 mb-4">
                Product Description
              </h2>
              <div className="text-cane-700 leading-relaxed whitespace-pre-line">
                {product.description}
              </div>
            </div>
          )}

          <div className="space-y-6">
            {product.specifications.length > 0 && (
              <div>
                <h2 className="font-playfair text-xl font-semibold text-cane-900 mb-3">
                  Specifications
                </h2>
                <dl className="space-y-2">
                  {product.specifications.map((spec) => (
                    <div
                      key={spec.id}
                      className="flex justify-between text-sm border-b border-cane-100 pb-2"
                    >
                      <dt className="text-cane-500 font-medium">{spec.label}</dt>
                      <dd className="text-cane-800 font-semibold text-right">
                        {spec.value}{spec.unit ? ` ${spec.unit}` : ""}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            )}

            {product.measurements.length > 0 && (
              <div>
                <h2 className="font-playfair text-xl font-semibold text-cane-900 mb-3">
                  Dimensions
                </h2>
                <dl className="space-y-2">
                  {product.measurements.map((m) => (
                    <div
                      key={m.id}
                      className="flex justify-between text-sm border-b border-cane-100 pb-2"
                    >
                      <dt className="text-cane-500 font-medium capitalize">{m.dimension}</dt>
                      <dd className="text-cane-800 font-semibold">
                        {Number(m.value)} {m.unit}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            )}

            {/* Key attributes from schema */}
            <div>
              <h2 className="font-playfair text-xl font-semibold text-cane-900 mb-3">
                Details
              </h2>
              <dl className="space-y-2">
                {product.material && (
                  <div className="flex justify-between text-sm border-b border-cane-100 pb-2">
                    <dt className="text-cane-500">Material</dt>
                    <dd className="text-cane-800 font-semibold">{product.material}</dd>
                  </div>
                )}
                {product.caneType && (
                  <div className="flex justify-between text-sm border-b border-cane-100 pb-2">
                    <dt className="text-cane-500">Cane Type</dt>
                    <dd className="text-cane-800 font-semibold">{product.caneType}</dd>
                  </div>
                )}
                {product.finish && (
                  <div className="flex justify-between text-sm border-b border-cane-100 pb-2">
                    <dt className="text-cane-500">Finish</dt>
                    <dd className="text-cane-800 font-semibold">{product.finish}</dd>
                  </div>
                )}
                <div className="flex justify-between text-sm border-b border-cane-100 pb-2">
                  <dt className="text-cane-500">Use</dt>
                  <dd className="text-cane-800 font-semibold">
                    {[product.isIndoor && "Indoor", product.isOutdoor && "Outdoor"]
                      .filter(Boolean)
                      .join(" / ")}
                  </dd>
                </div>
                {product.assemblyRequired && (
                  <div className="flex justify-between text-sm border-b border-cane-100 pb-2">
                    <dt className="text-cane-500">Assembly</dt>
                    <dd className="text-cane-800 font-semibold">Required</dd>
                  </div>
                )}
              </dl>
            </div>
          </div>
        </div>

        {/* Reviews */}
        {product.reviews.length > 0 && (
          <div className="mt-16">
            <h2 className="font-playfair text-2xl font-semibold text-cane-900 mb-6">
              Customer Reviews
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {product.reviews.map((review) => {
                const reviewerName =
                  review.user?.name ?? review.guestName ?? "Customer";
                return (
                  <div
                    key={review.id}
                    className="bg-white rounded-xl p-5 shadow-sm border border-cane-100"
                  >
                    <div className="flex items-start justify-between gap-4 mb-3">
                      <div>
                        <div className="font-semibold text-cane-800">
                          {reviewerName}
                        </div>
                        {review.isVerifiedPurchase && (
                          <div className="text-xs text-forest-600 font-medium">
                            ✓ Verified Purchase
                          </div>
                        )}
                      </div>
                      <div className="flex text-amber-400 flex-shrink-0">
                        {Array.from({ length: 5 }, (_, i) => (
                          <span key={i}>
                            {i < review.rating ? "★" : "☆"}
                          </span>
                        ))}
                      </div>
                    </div>
                    {review.title && (
                      <p className="font-medium text-cane-800 mb-1">
                        {review.title}
                      </p>
                    )}
                    {review.body && (
                      <p className="text-sm text-cane-600 leading-relaxed">
                        {review.body}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <div className="mt-16 pt-10 border-t border-cane-100">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="font-playfair text-2xl font-semibold text-cane-900">
                  Related Products
                </h2>
                <p className="text-sm text-cane-500 mt-1">
                  More handcrafted pieces you may like
                </p>
              </div>
              <Link
                href={
                  product.category
                    ? `/products?category=${product.category.slug}`
                    : "/products"
                }
                className="text-sm font-medium text-forest-700 hover:text-forest-900 transition-colors"
              >
                View All →
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {relatedProducts.map((rel) => (
                <ProductCard key={rel.id} product={rel} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
