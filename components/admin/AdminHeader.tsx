"use client";

import { Bell, Search, LogOut } from "lucide-react";
import { signOut } from "next-auth/react";
import type { UserRole } from "@prisma/client";

const ROLE_LABELS: Record<UserRole, string> = {
  SUPER_ADMIN: "Super Admin",
  OWNER: "Owner",
  MANAGER: "Manager",
  ORDER_STAFF: "Order Staff",
  CONTENT_MANAGER: "Content Manager",
  SUPPORT_STAFF: "Support Staff",
  CUSTOMER: "Customer",
};

interface AdminHeaderProps {
  userName?: string | null;
  userRole: UserRole;
}

export function AdminHeader({ userName, userRole }: AdminHeaderProps) {
  return (
    <header className="h-14 bg-white border-b border-[#E5D9C9] flex items-center justify-between px-6 shrink-0">
      {/* Search */}
      <div className="relative w-64 hidden md:block">
        <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#77736B]" />
        <input
          type="search"
          placeholder="Search orders, products..."
          className="w-full pl-8 pr-3 py-1.5 text-sm border border-[#E5D9C9] rounded-lg bg-[#F8F3EB] focus:outline-none focus:ring-1 focus:ring-[#203B29]/20 focus:border-[#203B29] placeholder:text-[#A09A91]"
        />
      </div>

      {/* Right side */}
      <div className="flex items-center gap-3 ml-auto">
        {/* Notifications */}
        <button className="relative p-2 rounded-lg hover:bg-[#F8F3EB] transition-colors">
          <Bell size={16} className="text-[#77736B]" />
          <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-[#B88753]" />
        </button>

        {/* User info */}
        <div className="flex items-center gap-2 pl-3 border-l border-[#E5D9C9]">
          <div className="w-7 h-7 rounded-full bg-[#EFE3D3] flex items-center justify-center font-display font-bold text-[#203B29] text-xs">
            {(userName || "A")[0].toUpperCase()}
          </div>
          <div className="hidden md:block">
            <p className="text-xs font-medium text-[#25251F] leading-tight">
              {userName || "Admin"}
            </p>
            <p className="text-[10px] text-[#77736B]">{ROLE_LABELS[userRole]}</p>
          </div>
        </div>

        {/* Sign out */}
        <button
          onClick={() => signOut({ callbackUrl: "/auth/login" })}
          className="p-2 rounded-lg hover:bg-[#F8F3EB] text-[#77736B] hover:text-[#203B29] transition-colors"
          title="Sign out"
        >
          <LogOut size={15} />
        </button>
      </div>
    </header>
  );
}
