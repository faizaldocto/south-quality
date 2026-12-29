import Link from "next/link";
import { MapPin, Phone, MessageCircle, ArrowUpRight, Leaf } from "lucide-react";

export function SiteFooter() {
  return (
    <footer className="bg-[#1A2F22] text-[#EFE3D3] border-t border-[#2D4D39]">
      {/* Top Catalog & Brand Banner */}
      <div className="border-b border-[#294635]">
        <div className="container-content py-8 md:py-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-full border border-[#D9B78D]/50 bg-[#243E2E] flex items-center justify-center shrink-0">
              <Leaf size={22} className="text-[#D9B78D]" />
            </div>
            <div>
              <h3 className="font-display text-2xl font-bold text-[#FAF6F0] leading-none">
                South Quality Cane Furniture
              </h3>
              <p className="text-xs tracking-[0.14em] uppercase text-[#D9B78D] mt-1.5">
                Handcrafted in Tamil Nadu &middot; Crafted for a Better Home
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
            <span className="text-xs text-[#C2D3C7]">
              Request our latest catalog &amp; model photos:
            </span>
            <a
              href="https://wa.me/919751141124?text=Hello,%20I%27m%20interested%20in%20your%20cane%20furniture.%20Please%20share%20your%20catalog."
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2.5 bg-[#F3E2C7] hover:bg-[#E8CFA9] text-[#1A2F22] text-xs sm:text-sm font-semibold px-5 py-2.5 rounded-full transition-colors shadow-sm"
            >
              <MessageCircle size={16} className="text-[#25D366] fill-[#25D366]" />
              <span>Chat Now</span>
              <span className="font-bold">+91 97511 41124</span>
            </a>
          </div>
        </div>
      </div>

      {/* Main 4-Column Links & Info */}
      <div className="container-content py-10 md:py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-10">
          {/* Shop Categories */}
          <div>
            <h4 className="text-xs font-semibold tracking-[0.16em] uppercase text-[#D9B78D] mb-4">
              Furniture Range
            </h4>
            <ul className="space-y-2.5 text-sm text-[#C6D5CB]">
              <li>
                <Link href="/products" className="hover:text-[#FAF6F0] transition-colors">
                  All Products
                </Link>
              </li>
              <li>
                <Link href="/products?category=sofa-sets" className="hover:text-[#FAF6F0] transition-colors">
                  Cane Sofa Sets
                </Link>
              </li>
              <li>
                <Link href="/products?category=swings" className="hover:text-[#FAF6F0] transition-colors">
                  Swings &amp; Jhulas
                </Link>
              </li>
              <li>
                <Link href="/products?category=easy-chairs" className="hover:text-[#FAF6F0] transition-colors">
                  Easy Chairs
                </Link>
              </li>
              <li>
                <Link href="/products?category=baby-cradles" className="hover:text-[#FAF6F0] transition-colors">
                  Baby Cradles
                </Link>
              </li>
              <li>
                <Link href="/products?category=moodas" className="hover:text-[#FAF6F0] transition-colors">
                  Moodas &amp; Baskets
                </Link>
              </li>
            </ul>
          </div>

          {/* Customer Care */}
          <div>
            <h4 className="text-xs font-semibold tracking-[0.16em] uppercase text-[#D9B78D] mb-4">
              Customer Care
            </h4>
            <ul className="space-y-2.5 text-sm text-[#C6D5CB]">
              <li>
                <Link href="/about" className="hover:text-[#FAF6F0] transition-colors">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/track-order" className="hover:text-[#FAF6F0] transition-colors">
                  Track Your Order
                </Link>
              </li>
              <li>
                <Link href="/delivery" className="hover:text-[#FAF6F0] transition-colors">
                  Delivery Information
                </Link>
              </li>
              <li>
                <Link href="/returns" className="hover:text-[#FAF6F0] transition-colors">
                  Return Policy
                </Link>
              </li>
              <li>
                <Link href="/faq" className="hover:text-[#FAF6F0] transition-colors">
                  FAQs
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-[#FAF6F0] transition-colors">
                  Contact Us
                </Link>
              </li>
            </ul>
          </div>

          {/* Workshop Address & Contact */}
          <div>
            <h4 className="text-xs font-semibold tracking-[0.16em] uppercase text-[#D9B78D] mb-4">
              Workshop &amp; Contact
            </h4>
            <ul className="space-y-3 text-sm text-[#C6D5CB]">
              <li className="flex items-start gap-2.5">
                <MapPin size={16} className="text-[#D9B78D] mt-0.5 shrink-0" />
                <span className="leading-relaxed">
                  NH 32, Thulasenthira Puram,
                  <br />
                  Near Sirkazhi / Mayiladuthurai,
                  <br />
                  Tamil Nadu, India
                </span>
              </li>
              <li>
                <a
                  href="tel:+919751141124"
                  className="inline-flex items-center gap-2.5 hover:text-[#FAF6F0] transition-colors"
                >
                  <Phone size={15} className="text-[#D9B78D] shrink-0" />
                  <span>+91 97511 41124</span>
                </a>
              </li>
            </ul>
          </div>

          {/* Follow & Policies */}
          <div>
            <h4 className="text-xs font-semibold tracking-[0.16em] uppercase text-[#D9B78D] mb-4">
              Connect With Us
            </h4>
            <div className="flex items-center gap-3 mb-4">
              <a
                href="https://southqualitycanefurniture.blogspot.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Blog"
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#243E2E] hover:bg-[#2E4F3B] border border-[#355943] text-xs font-medium text-[#FAF6F0] transition-colors"
              >
                <span className="w-5 h-5 rounded bg-[#E66C2C] flex items-center justify-center text-white font-bold text-xs">
                  B
                </span>
                Blog
                <ArrowUpRight size={13} />
              </a>
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#243E2E] hover:bg-[#2E4F3B] border border-[#355943] text-xs font-medium text-[#FAF6F0] transition-colors"
              >
                <span className="w-5 h-5 rounded bg-gradient-to-tr from-[#F58529] via-[#DD2A7B] to-[#8134AF] flex items-center justify-center text-white">
                  <svg viewBox="0 0 24 24" className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2">
                    <rect x="2" y="2" width="20" height="20" rx="5" />
                    <circle cx="12" cy="12" r="4" />
                  </svg>
                </span>
                Instagram
                <ArrowUpRight size={13} />
              </a>
            </div>
            <p className="text-xs text-[#9BB4A3] leading-relaxed">
              Follow for new cane furniture designs, custom builds, and workshop updates.
            </p>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-[#294635] bg-[#14251B]">
        <div className="container-content py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#8FA897]">
          <p>
            © {new Date().getFullYear()} South Quality Cane Furniture. All rights reserved.
          </p>
          <div className="flex items-center gap-4">
            <Link href="/privacy" className="hover:text-[#FAF6F0] transition-colors">
              Privacy Policy
            </Link>
            <Link href="/terms" className="hover:text-[#FAF6F0] transition-colors">
              Terms &amp; Conditions
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
