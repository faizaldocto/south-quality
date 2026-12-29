"use client";

import { useRef } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, ArrowRight } from "lucide-react";
import { ProductCard } from "@/components/store/ProductCard";
import type { ProductCard as ProductCardType } from "@/types";

interface ProductCarouselProps {
  products: ProductCardType[];
  title?: string;
  subtitle?: string;
}

export function ProductCarousel({
  products,
  title = "Featured Cane Collection",
  subtitle = "Handpicked pieces crafted in Tamil Nadu — swipe or use arrows to browse.",
}: ProductCarouselProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  if (products.length === 0) return null;

  function scroll(direction: "left" | "right") {
    const el = scrollRef.current;
    if (!el) return;
    const step = Math.max(el.clientWidth * 0.8, 300);
    el.scrollBy({
      left: direction === "left" ? -step : step,
      behavior: "smooth",
    });
  }

  return (
    <section className="py-10 md:py-14 bg-[#FAF6F0]">
      <div className="container-content">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-7">
          <div>
            <p className="text-xs uppercase tracking-[0.16em] text-[#8E6538] font-semibold mb-1.5">
              Handcrafted Highlights
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#203B29]">
              {title}
            </h2>
            <p className="text-sm text-[#6B665D] mt-1">{subtitle}</p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => scroll("left")}
              aria-label="Scroll products left"
              className="w-10 h-10 rounded-full border border-[#D7C9B4] bg-white hover:bg-[#F3E7D8] text-[#203B29] flex items-center justify-center transition-colors cursor-pointer"
            >
              <ChevronLeft size={18} />
            </button>
            <button
              type="button"
              onClick={() => scroll("right")}
              aria-label="Scroll products right"
              className="w-10 h-10 rounded-full border border-[#D7C9B4] bg-white hover:bg-[#F3E7D8] text-[#203B29] flex items-center justify-center transition-colors cursor-pointer"
            >
              <ChevronRight size={18} />
            </button>
            <Link
              href="/products"
              className="ml-2 inline-flex items-center gap-1.5 text-sm font-medium text-[#203B29] hover:text-[#B88753] transition-colors"
            >
              View All
              <ArrowRight size={14} />
            </Link>
          </div>
        </div>

        <div
          ref={scrollRef}
          className="flex gap-5 overflow-x-auto pb-4 snap-x snap-mandatory scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {products.map((product) => (
            <div
              key={product.id}
              className="w-[260px] sm:w-[280px] lg:w-[285px] shrink-0 snap-start"
            >
              <ProductCard product={product} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
