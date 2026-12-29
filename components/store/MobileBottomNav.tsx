"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, LayoutGrid, Search, ShoppingBag, User } from "lucide-react";

const TABS = [
  { label: "Home", href: "/", icon: Home },
  { label: "Shop", href: "/products", icon: LayoutGrid },
  { label: "Search", href: "/search", icon: Search },
  { label: "Cart", href: "/cart", icon: ShoppingBag },
  { label: "Account", href: "/account", icon: User },
];

export function MobileBottomNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Mobile navigation"
      className="md:hidden fixed bottom-0 inset-x-0 z-50 bg-[#FAF6F0]/95 backdrop-blur-md border-t border-[#E5D9C9] shadow-[0_-4px_20px_rgba(32,59,41,0.08)] pb-[env(safe-area-inset-bottom)]"
    >
      <div className="grid grid-cols-5 h-16">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const active =
            tab.href === "/"
              ? pathname === "/"
              : pathname.startsWith(tab.href);

          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={`flex flex-col items-center justify-center gap-1 transition-colors active:scale-95 ${
                active
                  ? "text-[#203B29] font-semibold"
                  : "text-[#77736B] hover:text-[#203B29]"
              }`}
            >
              <span
                className={`px-3 py-1 rounded-full transition-colors ${
                  active ? "bg-[#EFE3D3]" : ""
                }`}
              >
                <Icon size={20} strokeWidth={active ? 2.2 : 1.75} />
              </span>
              <span className="text-[0.65rem] leading-none">{tab.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
