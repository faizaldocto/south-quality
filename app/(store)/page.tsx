import type { Metadata } from "next";
import Link from "next/link";
import { db } from "@/lib/db";
import { ProductCarousel } from "@/components/store/ProductCarousel";
import type { ProductCard as ProductCardType } from "@/types";
import {
  ArrowRight,
  Truck,
  MapPin,
  Home,
  Award,
  HandHeart,
  Landmark,
  Banknote,
  Smartphone,
  Star,
  Sparkles,
  MessageCircle,
  Ruler,
  ShieldCheck,
} from "lucide-react";

export const metadata: Metadata = {
  title: "South Quality Cane Furniture | Handcrafted Cane & Bamboo Furniture",
  description:
    "Discover handcrafted cane and bamboo furniture made with traditional craftsmanship. Sofa sets, swings, easy chairs, cradles and more. Delivery across South India.",
};

const CATEGORIES = [
  {
    name: "Sofa Sets",
    slug: "sofa-sets",
    image: "/images/cat-sofa-sets.jpg",
  },
  {
    name: "Swings (Jhulas)",
    slug: "swings",
    image: "/images/cat-swings.jpg",
  },
  {
    name: "Easy Chairs",
    slug: "easy-chairs",
    image: "/images/cat-easy-chairs.jpg",
  },
  {
    name: "Baby Furniture",
    sublabel: "(Cradles)",
    slug: "baby-cradles",
    image: "/images/cat-baby-cradles.jpg",
  },
  {
    name: "Moodas",
    sublabel: "(Stools)",
    slug: "moodas",
    image: "/images/cat-moodas.jpg",
  },
  {
    name: "Laundry Baskets",
    slug: "laundry-baskets",
    image: "/images/cat-laundry-baskets.jpg",
  },
];

const TRUST_FEATURES = [
  {
    icon: HandHeart,
    line1: "Handmade",
    line2: "Quality",
  },
  {
    icon: Award,
    line1: "Durable &",
    line2: "Long Lasting",
  },
  {
    icon: Home,
    line1: "Elegant Designs",
    line2: "for Every Home",
  },
  {
    icon: Truck,
    line1: "Pan India",
    line2: "Doorstep Delivery",
  },
];

const CRAFT_HIGHLIGHTS = [
  {
    icon: Sparkles,
    title: "Seasoned Natural Cane",
    desc: "We select mature, sustainably harvested Assam & South Indian cane, treated for strength and natural sheen.",
  },
  {
    icon: Ruler,
    title: "Custom Sizing & Finishes",
    desc: "Need a sofa set or swing tailored to your balcony or living room? We craft to your exact dimensions.",
  },
  {
    icon: ShieldCheck,
    title: "Built for Generations",
    desc: "Tight hand-woven joints and sturdy frames ensure lightweight comfort without compromising durability.",
  },
];

const TESTIMONIALS = [
  {
    name: "Karthik Subramanian",
    city: "Chennai, TN",
    quote:
      "Ordered a 5-seater cane sofa set for our living room. The weaving quality and finish exceeded expectations, and delivery to Chennai arrived right on time.",
    product: "Cane Sofa Set",
  },
  {
    name: "Lakshmi Narayanan",
    city: "Coimbatore, TN",
    quote:
      "We bought a cane swing with stand for our veranda. It feels super sturdy and looks gorgeous amidst our plants. Everyone at home loves it.",
    product: "Cane Swing (Jhula)",
  },
  {
    name: "Deepa Menon",
    city: "Bengaluru, KA",
    quote:
      "The traditional cane baby cradle is so breathable and well-crafted. Great communication on WhatsApp throughout the order and dispatch.",
    product: "Cane Baby Cradle",
  },
];

export const dynamic = "force-dynamic";

export default async function HomePage() {
  let carouselSettings: { key: string; value: unknown }[] = [];
  let rawCarouselProducts: Awaited<ReturnType<typeof db.product.findMany<{
    include: {
      images: { where: { isMain: true }; take: 1 };
      category: { select: { name: true; slug: true } };
    };
  }>>> = [];

  try {
    [carouselSettings, rawCarouselProducts] = await Promise.all([
      db.siteSetting.findMany({
        where: {
          key: { in: ["homepage.carouselEnabled", "homepage.carouselTitle"] },
        },
      }),
      db.product.findMany({
        where: {
          status: "ACTIVE",
          showOnHomepage: true,
        },
        include: {
          images: { where: { isMain: true }, take: 1 },
          category: { select: { name: true, slug: true } },
        },
        orderBy: [
          { isFeatured: "desc" },
          { isBestSeller: "desc" },
          { updatedAt: "desc" },
        ],
        take: 12,
      }),
    ]);
  } catch (err) {
    console.error("Homepage DB fetch error:", err);
  }

  const settingsMap = Object.fromEntries(
    carouselSettings.map((s) => [s.key, s.value])
  );
  const carouselEnabled = settingsMap["homepage.carouselEnabled"] !== false;
  const carouselTitle =
    typeof settingsMap["homepage.carouselTitle"] === "string" &&
    settingsMap["homepage.carouselTitle"].trim().length > 0
      ? settingsMap["homepage.carouselTitle"]
      : "Featured Cane Collection";

  const carouselProducts: ProductCardType[] = rawCarouselProducts.map((p) => ({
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
    <div className="bg-[#FAF6F0] text-[#25251F]">
      {/* ── 1. HERO SECTION ── */}
      <section className="relative w-full min-h-[380px] sm:min-h-[520px] lg:min-h-[580px] flex items-center overflow-hidden bg-[#1E1810]">
        {/* Background Image */}
        <img
          src="/images/hero-bg.png"
          alt="Sunlit living room with handcrafted cane and rattan furniture"
          className="absolute inset-0 w-full h-full object-cover object-[center_22%]"
        />
        {/* Light Dark Tint + Soft Left Gradient Overlay */}
        <div className="absolute inset-0 bg-[#1A1510]/20" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#1E1810]/75 via-[#1E1810]/40 to-transparent" />

        <div className="container-content relative z-10 py-14 md:py-20">
          <div className="max-w-xl text-left">
            <p className="text-xs sm:text-sm tracking-[0.04em] text-[#F5EBDC]/95 font-normal mb-3">
              Tradition &bull; Craftsmanship &bull; Timeless Comfort
            </p>
            <h1 className="font-display text-4xl sm:text-5xl md:text-[3.75rem] lg:text-[4.25rem] font-medium text-[#FAF6F0] leading-[1.04] tracking-tight mb-4">
              Premium Cane
              <br />
              Furniture
            </h1>
            <p className="text-sm sm:text-base text-[#F5EBDC]/95 font-normal">
              Handcrafted with care. Designed for your home.
            </p>

            {/* Short warm accent line */}
            <div className="w-16 h-[1.5px] bg-[#D9B78D]/85 my-5" />

            <Link
              href="/products"
              className="inline-flex items-center gap-2.5 bg-[#F3E2C7] hover:bg-[#E8CFA9] text-[#2A2218] font-medium text-sm px-6 py-3 rounded-full shadow-md transition-all duration-200 hover:translate-y-[-1px]"
            >
              Explore Our Collection
              <ArrowRight size={15} />
            </Link>
          </div>
        </div>
      </section>

      {/* ── 2. OUR FURNITURE RANGE ── */}
      <section className="py-12 md:py-16">
        <div className="container-content">
          <div className="text-center mb-9">
            <div className="flex items-center justify-center gap-4 mb-2">
              <span className="hidden sm:block h-px w-24 md:w-40 bg-[#D7C9B4]" />
              <h2 className="font-display text-2xl sm:text-3xl md:text-[2rem] font-bold text-[#203B29]">
                Our Furniture Range
              </h2>
              <span className="hidden sm:block h-px w-24 md:w-40 bg-[#D7C9B4]" />
            </div>
            <p className="text-sm text-[#6B665D]">
              Beautifully crafted. Perfect for every space.
            </p>
          </div>

          <div className="flex overflow-x-auto snap-x snap-mandatory gap-3 pb-2 -mx-4 px-4 sm:mx-0 sm:px-0 sm:pb-0 sm:grid sm:grid-cols-3 lg:grid-cols-6 sm:gap-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {CATEGORIES.map((cat) => (
              <Link
                key={cat.slug}
                href={`/products?category=${cat.slug}`}
                className="group w-[138px] shrink-0 snap-start sm:w-auto bg-[#F3ECE1] hover:bg-[#EDE2D2] rounded-xl border border-[#E6DAC8] overflow-hidden transition-all duration-200 hover:shadow-md active:scale-[0.98] flex flex-col"
              >
                <div className="aspect-[4/3] w-full bg-[#F3ECE1] overflow-hidden flex items-center justify-center p-2">
                  <img
                    src={cat.image}
                    alt={cat.name}
                    className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <div className="px-2.5 py-3 text-center mt-auto bg-[#F6F0E6]/70">
                  <p className="text-xs sm:text-sm font-medium text-[#25251F] group-hover:text-[#203B29] leading-snug">
                    {cat.name}
                  </p>
                  {cat.sublabel && (
                    <p className="text-[0.72rem] text-[#6B665D] leading-tight mt-0.5">
                      {cat.sublabel}
                    </p>
                  )}
                </div>
              </Link>
            ))}
          </div>

          {/* ── 3. 4-ITEM TRUST STRIP ── */}
          <div className="mt-8 bg-[#F3E7D8] border border-[#E5D4BE] rounded-xl py-4 px-4 md:px-6">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-0 lg:divide-x lg:divide-[#DCC7AC]">
              {TRUST_FEATURES.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.line1}
                    className="flex items-center justify-center gap-3 px-3 py-1"
                  >
                    <Icon
                      size={22}
                      strokeWidth={1.6}
                      className="text-[#5C4B37] shrink-0"
                    />
                    <div className="text-xs sm:text-sm font-medium text-[#2E2A23] leading-tight">
                      <div>{item.line1}</div>
                      <div>{item.line2}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* ── 3. HOMEPAGE PRODUCT CAROUSEL (Admin Controlled) ── */}
      {carouselEnabled && carouselProducts.length > 0 && (
        <ProductCarousel products={carouselProducts} title={carouselTitle} />
      )}

      {/* ── 3B. SMART SWING FINDER CTA ── */}
      <section className="py-8">
        <div className="container-content">
          <div className="bg-[#203B29] text-[#FAF6F0] rounded-2xl p-6 sm:p-8 md:p-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 shadow-sm">
            <div className="max-w-xl">
              <span className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.16em] text-[#D9B78D] font-semibold mb-2">
                <Sparkles size={14} />
                Guided Swing Finder
              </span>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#FAF6F0] leading-snug">
                Not Sure Which Swing Is Right for You?
              </h2>
              <p className="text-sm text-[#C6D5CB] mt-2">
                Answer a few simple questions and discover the perfect swing for your home.
              </p>
            </div>
            <Link
              href="/find-your-swing"
              className="inline-flex items-center gap-2.5 bg-[#F3E2C7] hover:bg-[#E8CFA9] text-[#203B29] font-semibold text-sm px-6 py-3 rounded-full shadow-md transition-all shrink-0"
            >
              Find My Perfect Swing
              <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      {/* ── 4. ABOUT SOUTH QUALITY CANE FURNITURE ── */}
      <section className="py-6 md:py-10">
        <div className="container-content">
          <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <div className="lg:col-span-5">
              <div className="rounded-2xl overflow-hidden shadow-md border border-[#E6DAC8] aspect-[4/3] bg-[#EAE2D3]">
                <img
                  src="/images/about-swing.jpg"
                  alt="Handcrafted cane garden swing in sunlit patio"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            <div className="lg:col-span-7 relative">
              <svg
                aria-hidden="true"
                viewBox="0 0 200 200"
                className="hidden md:block absolute -top-6 right-0 w-44 h-44 text-[#203B29]/[0.07] pointer-events-none select-none"
                fill="currentColor"
              >
                <path d="M180 20 C140 30, 110 55, 90 95 C115 70, 145 55, 180 50 C140 65, 110 90, 92 125 C120 100, 150 90, 185 88 C145 102, 112 122, 95 155 C125 135, 155 128, 190 130 C145 142, 110 158, 85 185 L75 180 C90 140, 110 85, 180 20 Z" />
              </svg>

              <p className="text-xs sm:text-sm font-medium text-[#6B665D] mb-2">
                About South Quality Cane Furniture
              </p>
              <h2 className="font-display text-2xl sm:text-3xl md:text-[2.1rem] font-bold text-[#203B29] leading-tight mb-4 max-w-lg">
                Bringing Nature&apos;s Elegance into Your Home
              </h2>
              <p className="text-sm sm:text-[0.95rem] text-[#4A463E] leading-relaxed mb-3 max-w-xl">
                We are a leading manufacturer and supplier of handmade cane and
                bamboo furniture, located in Thulasenthira Puram (near Sirkazhi /
                Mayiladuthurai), Tamil Nadu.
              </p>
              <p className="text-sm sm:text-[0.95rem] text-[#4A463E] leading-relaxed mb-6 max-w-xl">
                From sofa sets to swings, easy chairs to baby cradles, we craft
                premium cane furniture with traditional skills and modern designs.
              </p>

              <div className="flex items-center justify-between gap-4">
                <Link
                  href="/about"
                  className="inline-flex items-center gap-2 bg-[#203B29] hover:bg-[#172C1E] text-[#FAF6F0] text-sm font-medium px-6 py-2.5 rounded-full transition-colors"
                >
                  Know More
                  <ArrowRight size={15} />
                </Link>

                <div className="hidden sm:flex flex-col items-center justify-center w-24 h-24 rounded-full border-2 border-[#C8B294] bg-[#F5EDE1] text-center p-2 shadow-sm shrink-0">
                  <span className="text-[0.55rem] uppercase tracking-[0.14em] text-[#7B654B]">
                    Est. Craft
                  </span>
                  <span className="font-display text-xs font-bold text-[#203B29] leading-tight my-0.5">
                    Premium
                    <br />
                    Cane Furniture
                  </span>
                  <span className="text-[0.6rem] text-[#B88753]">★ ★ ★</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── 5. CRAFTSMANSHIP & CUSTOM ORDERS (EXTRA SECTION) ── */}
      <section className="py-10 md:py-14 bg-[#F3ECE1]/65 border-y border-[#E6DAC8]">
        <div className="container-content">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-xs uppercase tracking-[0.16em] text-[#8E6538] font-semibold mb-1.5">
                Why Choose Us
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#203B29]">
                Traditional Craft, Tailored for Modern Living
              </h2>
            </div>
            <a
              href="https://wa.me/919751141124?text=Hello,%20I%20would%20like%20to%20enquire%20about%20a%20custom%20cane%20furniture%20order."
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-sm font-medium text-[#203B29] hover:text-[#B88753] transition-colors shrink-0"
            >
              <MessageCircle size={16} className="text-[#25D366]" />
              Enquire for Custom &amp; Bulk Orders
              <ArrowRight size={14} />
            </a>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {CRAFT_HIGHLIGHTS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="bg-[#FAF6F0] border border-[#E6DAC8] rounded-xl p-6 shadow-xs"
                >
                  <div className="w-10 h-10 rounded-lg bg-[#EFE3D3] text-[#203B29] flex items-center justify-center mb-4">
                    <Icon size={20} strokeWidth={1.7} />
                  </div>
                  <h3 className="font-display text-lg font-semibold text-[#203B29] mb-2">
                    {item.title}
                  </h3>
                  <p className="text-sm text-[#5B564E] leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── 6. CUSTOMER REVIEWS (EXTRA SECTION) ── */}
      <section className="py-10 md:py-14">
        <div className="container-content">
          <div className="text-center mb-8">
            <div className="inline-flex items-center gap-1.5 bg-[#F3E7D8] border border-[#E5D4BE] rounded-full px-3.5 py-1 text-xs font-medium text-[#203B29] mb-3">
              <Star size={13} className="fill-[#B88753] text-[#B88753]" />
              Rated 4.6 / 5 by Homeowners Across South India
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#203B29]">
              Loved in Homes Like Yours
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {TESTIMONIALS.map((review) => (
              <div
                key={review.name}
                className="bg-[#F6F0E6] border border-[#E6DAC8] rounded-xl p-6 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center gap-0.5 mb-3">
                    {[1, 2, 3, 4, 5].map((i) => (
                      <Star
                        key={i}
                        size={14}
                        className="fill-[#B88753] text-[#B88753]"
                      />
                    ))}
                  </div>
                  <p className="text-sm text-[#3B3730] leading-relaxed mb-4">
                    &ldquo;{review.quote}&rdquo;
                  </p>
                </div>
                <div className="pt-3 border-t border-[#E6DAC8] flex items-center justify-between text-xs">
                  <div>
                    <p className="font-semibold text-[#203B29]">{review.name}</p>
                    <p className="text-[#77736B]">{review.city}</p>
                  </div>
                  <span className="text-[#8E6538] font-medium bg-[#EFE3D3] px-2.5 py-1 rounded-full">
                    {review.product}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── 7. DELIVERY & PAYMENT INFO STRIP ── */}
      <section className="pb-12 pt-2">
        <div className="container-content">
          <div className="bg-[#EFECE3] border border-[#E0D9CA] rounded-xl p-6 md:p-7">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-0 md:divide-x md:divide-[#D5CEBF]">
              <div className="flex items-start gap-3.5 md:pr-6">
                <Truck
                  size={24}
                  strokeWidth={1.7}
                  className="text-[#203B29] mt-0.5 shrink-0"
                />
                <div>
                  <h3 className="text-sm font-semibold text-[#203B29] mb-1">
                    Fast &amp; Reliable Delivery
                  </h3>
                  <p className="text-xs text-[#5B564E] leading-relaxed">
                    Get it delivered to Chennai within 5 days and across South India.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5 md:px-6">
                <MapPin
                  size={24}
                  strokeWidth={1.7}
                  className="text-[#203B29] mt-0.5 shrink-0"
                />
                <div>
                  <h3 className="text-sm font-semibold text-[#203B29] mb-1">
                    Our Shipping Areas
                  </h3>
                  <p className="text-xs text-[#5B564E] leading-relaxed">
                    Tamil Nadu, Puducherry, Kerala, Karnataka, Andhra Pradesh,
                    Telangana &amp; Maharashtra
                  </p>
                </div>
              </div>

              <div className="md:pl-6">
                <h3 className="text-sm font-semibold text-[#203B29] mb-2.5">
                  Payment Options
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-2 xl:grid-cols-4 gap-2 text-[0.72rem] text-[#3B3730]">
                  <div className="flex items-center gap-1.5 bg-white/80 border border-[#DFD8C8] rounded-md px-2 py-1.5">
                    <Smartphone size={14} className="text-[#1A73E8] shrink-0" />
                    <span className="font-medium">GPay</span>
                  </div>
                  <div className="flex items-center gap-1.5 bg-white/80 border border-[#DFD8C8] rounded-md px-2 py-1.5">
                    <Smartphone size={14} className="text-[#5F259F] shrink-0" />
                    <span className="font-medium">PhonePe</span>
                  </div>
                  <div className="flex items-center gap-1.5 bg-white/80 border border-[#DFD8C8] rounded-md px-2 py-1.5">
                    <Landmark size={14} className="text-[#203B29] shrink-0" />
                    <span className="font-medium truncate">Net Banking</span>
                  </div>
                  <div className="flex items-center gap-1.5 bg-white/80 border border-[#DFD8C8] rounded-md px-2 py-1.5">
                    <Banknote size={14} className="text-[#2E7D32] shrink-0" />
                    <span className="font-medium truncate">COD</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
