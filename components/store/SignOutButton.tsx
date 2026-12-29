"use client";

import { signOut } from "next-auth/react";
import { LogOut } from "lucide-react";

export function SignOutButton() {
  return (
    <button
      type="button"
      onClick={() => signOut({ callbackUrl: "/" })}
      className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-cane-200 bg-white hover:bg-ivory-100 text-xs font-semibold text-cane-800 cursor-pointer"
    >
      <LogOut size={14} />
      Sign Out
    </button>
  );
}
