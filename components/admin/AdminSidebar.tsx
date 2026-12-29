"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Users,
  Boxes,
  CreditCard,
  Tag,
  Truck,
  BarChart3,
  FileText,
  Settings,
  ChevronRight,
  Store,
  ExternalLink,
  Sparkles,
  SlidersHorizontal,
  Activity,
} from "lucide-react";
import type { UserRole } from "@prisma/client";

interface NavItem {
  label: string;
  href: string;
  icon: React.ElementType;
  roles?: UserRole[];
  badge?: string;
}

const NAV_ITEMS: NavItem[] = [
  { label: "Dashboard", href: "/admin", icon: LayoutDashboard },
  { label: "Products", href: "/admin/products", icon: Package, roles: ["SUPER_ADMIN", "OWNER", "MANAGER", "CONTENT_MANAGER"] },
  { label: "Inventory", href: "/admin/inventory", icon: Boxes, roles: ["SUPER_ADMIN", "OWNER", "MANAGER"] },
  { label: "Orders", href: "/admin/orders", icon: ShoppingCart },
  { label: "Customers", href: "/admin/customers", icon: Users, roles: ["SUPER_ADMIN", "OWNER", "MANAGER", "SUPPORT_STAFF"] },
  { label: "Payments", href: "/admin/payments", icon: CreditCard, roles: ["SUPER_ADMIN", "OWNER"] },
  { label: "Promotions", href: "/admin/promotions", icon: Tag, roles: ["SUPER_ADMIN", "OWNER", "MANAGER"] },
  { label: "Shipments", href: "/admin/shipments", icon: Truck },
  { label: "Analytics", href: "/admin/analytics", icon: BarChart3, roles: ["SUPER_ADMIN", "OWNER"] },
  { label: "Content", href: "/admin/content", icon: FileText, roles: ["SUPER_ADMIN", "OWNER", "CONTENT_MANAGER"] },
  { label: "Swing Questionnaire", href: "/admin/smart-recommendations/questionnaire", icon: Sparkles, roles: ["SUPER_ADMIN", "OWNER", "MANAGER", "CONTENT_MANAGER"] },
  { label: "Swing Settings", href: "/admin/smart-recommendations/settings", icon: SlidersHorizontal, roles: ["SUPER_ADMIN", "OWNER", "MANAGER"] },
  { label: "Swing Analytics", href: "/admin/smart-recommendations/analytics", icon: Activity, roles: ["SUPER_ADMIN", "OWNER", "MANAGER"] },
  { label: "Settings", href: "/admin/settings", icon: Settings, roles: ["SUPER_ADMIN", "OWNER"] },
];

interface AdminSidebarProps {
  userRole: UserRole;
  userName?: string | null;
}

export function AdminSidebar({ userRole, userName }: AdminSidebarProps) {
  const pathname = usePathname();

  const allowedItems = NAV_ITEMS.filter(
    (item) => !item.roles || item.roles.includes(userRole)
  );

  const isActive = (href: string) => {
    if (href === "/admin") return pathname === "/admin";
    return pathname.startsWith(href);
  };

  return (
    <aside className="admin-sidebar w-60 xl:w-64 h-full flex flex-col shrink-0 overflow-y-auto">
      {/* Logo */}
      <div className="px-5 py-5 border-b border-[#2D5239]">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-[#B88753] flex items-center justify-center shrink-0">
            <Store size={16} className="text-white" />
          </div>
          <div>
            <p className="text-sm font-bold text-[#F8F3EB] leading-tight">South Quality</p>
            <p className="text-[9px] text-[#7DA98A] tracking-widest uppercase">Admin Panel</p>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4">
        <div className="space-y-0.5">
          {allowedItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 group ${
                  active
                    ? "bg-[#B88753] text-white shadow-sm"
                    : "text-[#C2D3C7] hover:bg-[#2D5239] hover:text-[#F8F3EB]"
                }`}
              >
                <Icon size={16} className={active ? "text-white" : "text-[#7DA98A] group-hover:text-[#D9B78D]"} />
                <span className="flex-1">{item.label}</span>
                {item.badge && (
                  <span className="ml-auto text-[10px] font-bold bg-[#B88753] text-white px-1.5 py-0.5 rounded-full">
                    {item.badge}
                  </span>
                )}
                {active && (
                  <ChevronRight size={12} className="ml-auto text-white/70" />
                )}
              </Link>
            );
          })}
        </div>
      </nav>

      {/* Bottom */}
      <div className="px-3 py-4 border-t border-[#2D5239]">
        <a
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2 px-3 py-2 rounded-lg text-xs text-[#7DA98A] hover:text-[#C2D3C7] hover:bg-[#2D5239] transition-colors"
        >
          <ExternalLink size={13} />
          View Store
        </a>
        <div className="mt-3 px-3">
          <p className="text-[10px] text-[#4B7A5C] truncate">
            Signed in as: <span className="text-[#7DA98A]">{userName || "Admin"}</span>
          </p>
          <p className="text-[10px] text-[#4B7A5C] mt-0.5">
            Role: <span className="text-[#7DA98A]">{userRole.replace("_", " ")}</span>
          </p>
        </div>
      </div>
    </aside>
  );
}
