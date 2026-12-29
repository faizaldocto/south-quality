"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { ShoppingCart, Heart, User, Search, Menu, X, Phone } from "lucide-react";

const NAV_LINKS = [
  { label: "Products", href: "/products" },
  { label: "Swing Finder", href: "/find-your-swing" },
  { label: "About", href: "/about" },
  { label: "Track Order", href: "/track-order" },
  { label: "FAQ", href: "/faq" },
  { label: "Contact", href: "/contact" },
];

export function SiteHeader() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <>
      {/* Announcement bar */}
      <div className="announcement-bar text-center px-4">
        <p className="text-xs tracking-widest uppercase">
          🌿 Handcrafted in Tamil Nadu &nbsp;|&nbsp; Delivery Across South India &nbsp;|&nbsp;
          <a
            href="https://wa.me/919751141124"
            className="underline hover:no-underline ml-1"
            target="_blank"
            rel="noopener noreferrer"
          >
            Chat on WhatsApp
          </a>
        </p>
      </div>

      {/* Main header */}
      <header
        className={`sticky top-0 z-50 bg-[#F8F3EB] border-b border-[#E5D9C9] transition-all duration-200 ${
          scrolled ? "shadow-[0_1px_12px_rgba(32,59,41,0.08)]" : ""
        }`}
      >
        <div className="container-content">
          <div className="flex items-center justify-between h-16 md:h-20">
            {/* Logo */}
            <Link href="/" className="flex flex-col leading-none group">
              <span className="font-display text-lg md:text-xl font-bold text-[#203B29] tracking-tight group-hover:text-[#B88753] transition-colors">
                South Quality
              </span>
              <span className="text-[0.65rem] md:text-xs font-body text-[#77736B] tracking-[0.15em] uppercase">
                Cane Furniture
              </span>
            </Link>

            {/* Desktop nav */}
            <nav className="hidden lg:flex items-center gap-6 xl:gap-8">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="text-sm font-body font-medium text-[#25251F] hover:text-[#203B29] relative group transition-colors"
                >
                  {link.label}
                  <span className="absolute -bottom-0.5 left-0 w-0 h-0.5 bg-[#B88753] group-hover:w-full transition-all duration-300 rounded-full" />
                </Link>
              ))}
            </nav>

            {/* Right actions */}
            <div className="flex items-center gap-2 md:gap-3">
              {/* Search */}
              <button
                onClick={() => setSearchOpen(!searchOpen)}
                className="p-2 rounded-full hover:bg-[#EFE3D3] transition-colors"
                aria-label="Search"
              >
                <Search size={18} className="text-[#203B29]" />
              </button>

              {/* WhatsApp (desktop) */}
              <a
                href="https://wa.me/919751141124"
                target="_blank"
                rel="noopener noreferrer"
                className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[#E5D9C9] hover:border-[#B88753] hover:bg-[#EFE3D3] transition-all text-xs font-medium text-[#203B29]"
              >
                <Phone size={13} />
                WhatsApp
              </a>

              {/* Wishlist */}
              <Link
                href="/account/wishlist"
                className="p-2 rounded-full hover:bg-[#EFE3D3] transition-colors relative"
                aria-label="Wishlist"
              >
                <Heart size={18} className="text-[#203B29]" />
              </Link>

              {/* Cart */}
              <Link
                href="/cart"
                className="p-2 rounded-full hover:bg-[#EFE3D3] transition-colors relative"
                aria-label="Cart"
              >
                <ShoppingCart size={18} className="text-[#203B29]" />
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#B88753] text-white text-[9px] font-bold flex items-center justify-center">
                  0
                </span>
              </Link>

              {/* Account */}
              <Link
                href="/account"
                className="hidden md:block p-2 rounded-full hover:bg-[#EFE3D3] transition-colors"
                aria-label="Account"
              >
                <User size={18} className="text-[#203B29]" />
              </Link>

              {/* Mobile menu toggle */}
              <button
                onClick={() => setMobileOpen(!mobileOpen)}
                className="lg:hidden p-2 rounded-full hover:bg-[#EFE3D3] transition-colors"
                aria-label="Menu"
              >
                {mobileOpen ? (
                  <X size={20} className="text-[#203B29]" />
                ) : (
                  <Menu size={20} className="text-[#203B29]" />
                )}
              </button>
            </div>
          </div>

          {/* Search bar */}
          {searchOpen && (
            <div className="pb-3 animate-slide-up">
              <form action="/search" method="GET">
                <div className="relative">
                  <Search
                    size={16}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-[#77736B]"
                  />
                  <input
                    type="search"
                    name="q"
                    placeholder="Search cane furniture..."
                    autoFocus
                    className="w-full pl-9 pr-4 py-2.5 text-sm border border-[#E5D9C9] rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-[#203B29]/20 focus:border-[#203B29]"
                  />
                </div>
              </form>
            </div>
          )}
        </div>

        {/* Mobile nav */}
        {mobileOpen && (
          <div className="lg:hidden border-t border-[#E5D9C9] bg-[#F8F3EB] animate-slide-in">
            <div className="container-content py-4 flex flex-col gap-1">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className="py-2.5 px-3 text-sm font-medium text-[#25251F] hover:text-[#203B29] hover:bg-[#EFE3D3] rounded-lg transition-colors"
                >
                  {link.label}
                </Link>
              ))}
              <div className="border-t border-[#E5D9C9] mt-2 pt-3 flex flex-col gap-2">
                <Link
                  href="/account"
                  className="flex items-center gap-2 py-2.5 px-3 text-sm font-medium text-[#25251F] hover:bg-[#EFE3D3] rounded-lg"
                  onClick={() => setMobileOpen(false)}
                >
                  <User size={16} />
                  My Account
                </Link>
                <a
                  href="https://wa.me/919751141124"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 py-2.5 px-3 text-sm font-medium text-[#25D366] hover:bg-[#EFE3D3] rounded-lg"
                >
                  <Phone size={16} />
                  WhatsApp: +91 97511 41124
                </a>
              </div>
            </div>
          </div>
        )}
      </header>
    </>
  );
}
