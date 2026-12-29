import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";

const ADMIN_ROLES = ["SUPER_ADMIN", "OWNER", "MANAGER", "ORDER_STAFF", "CONTENT_MANAGER", "SUPPORT_STAFF"];

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();

  if (!session?.user || !ADMIN_ROLES.includes(session.user.role)) {
    redirect("/auth/login?callbackUrl=/admin");
  }

  return (
    <div className="flex h-screen bg-[#F8F3EB] overflow-hidden">
      {/* Sidebar */}
      <AdminSidebar userRole={session.user.role} userName={session.user.name} />

      {/* Main area */}
      <div className="flex flex-col flex-1 overflow-hidden">
        <AdminHeader
          userName={session.user.name}
          userRole={session.user.role}
        />
        <main className="flex-1 overflow-y-auto p-6 md:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
