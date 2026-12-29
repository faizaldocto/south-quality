import type { Metadata } from "next";
import {
  TrendingUp,
  ShoppingCart,
  Users,
  Package,
  AlertTriangle,
  Clock,
  CheckCircle,
  XCircle,
  Truck,
  ArrowUpRight,
  ArrowDownRight,
  IndianRupee,
} from "lucide-react";
import Link from "next/link";
import { prisma } from "@/lib/db";
import { auth } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Dashboard | Admin",
};

async function getDashboardStats() {
  try {
    const [
      totalOrders,
      pendingOrders,
      processingOrders,
      shippedOrders,
      deliveredOrders,
      cancelledOrders,
      totalCustomers,
      totalProducts,
    ] = await Promise.all([
      prisma.order.count(),
      prisma.order.count({ where: { status: "PENDING" } }),
      prisma.order.count({ where: { status: { in: ["CONFIRMED", "PROCESSING", "MANUFACTURING"] } } }),
      prisma.order.count({ where: { status: { in: ["SHIPPED", "OUT_FOR_DELIVERY"] } } }),
      prisma.order.count({ where: { status: "DELIVERED" } }),
      prisma.order.count({ where: { status: "CANCELLED" } }),
      prisma.user.count({ where: { role: "CUSTOMER" } }),
      prisma.product.count({ where: { status: "ACTIVE" } }),
    ]);

    // Revenue (from paid orders)
    const revenueResult = await prisma.order.aggregate({
      _sum: { total: true },
      where: { paymentStatus: "PAID" },
    });

    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);

    const todayOrders = await prisma.order.count({
      where: { createdAt: { gte: todayStart } },
    });

    const monthStart = new Date();
    monthStart.setDate(1);
    monthStart.setHours(0, 0, 0, 0);

    const monthRevenue = await prisma.order.aggregate({
      _sum: { total: true },
      where: { createdAt: { gte: monthStart }, paymentStatus: "PAID" },
    });

    // Low stock products
    const lowStockCount = await prisma.inventory.count({
      where: {
        quantity: { lte: prisma.inventory.fields.lowStockThreshold },
        trackInventory: true,
      },
    }).catch(() => 0);

    return {
      orders: {
        total: totalOrders,
        pending: pendingOrders,
        processing: processingOrders,
        shipped: shippedOrders,
        delivered: deliveredOrders,
        cancelled: cancelledOrders,
        today: todayOrders,
      },
      revenue: {
        total: Number(revenueResult._sum.total || 0),
        thisMonth: Number(monthRevenue._sum.total || 0),
      },
      customers: { total: totalCustomers },
      products: {
        active: totalProducts,
        lowStock: lowStockCount,
      },
    };
  } catch {
    // Return zeros if DB not connected
    return {
      orders: { total: 0, pending: 0, processing: 0, shipped: 0, delivered: 0, cancelled: 0, today: 0 },
      revenue: { total: 0, thisMonth: 0 },
      customers: { total: 0 },
      products: { active: 0, lowStock: 0 },
    };
  }
}

function formatCurrency(amount: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

export default async function AdminDashboard() {
  const session = await auth();
  const stats = await getDashboardStats();

  const statCards = [
    {
      title: "Total Revenue",
      value: formatCurrency(stats.revenue.total),
      sub: `${formatCurrency(stats.revenue.thisMonth)} this month`,
      icon: IndianRupee,
      color: "bg-[#EBF0EC] text-[#203B29]",
      trend: null,
    },
    {
      title: "Total Orders",
      value: stats.orders.total.toLocaleString("en-IN"),
      sub: `${stats.orders.today} today`,
      icon: ShoppingCart,
      color: "bg-[#EEF4FF] text-[#3B5BDB]",
      trend: null,
    },
    {
      title: "Active Customers",
      value: stats.customers.total.toLocaleString("en-IN"),
      sub: "Registered accounts",
      icon: Users,
      color: "bg-[#FFF3E0] text-[#E65100]",
      trend: null,
    },
    {
      title: "Active Products",
      value: stats.products.active.toLocaleString("en-IN"),
      sub: stats.products.lowStock > 0 ? `${stats.products.lowStock} low stock` : "All well-stocked",
      icon: Package,
      color: stats.products.lowStock > 0 ? "bg-[#FFF3E0] text-[#E65100]" : "bg-[#E8F5E9] text-[#2E7D32]",
      trend: null,
    },
  ];

  const orderStatusCards = [
    { label: "Pending", count: stats.orders.pending, icon: Clock, color: "text-amber-600", bg: "bg-amber-50" },
    { label: "Processing", count: stats.orders.processing, icon: TrendingUp, color: "text-blue-600", bg: "bg-blue-50" },
    { label: "Shipped", count: stats.orders.shipped, icon: Truck, color: "text-indigo-600", bg: "bg-indigo-50" },
    { label: "Delivered", count: stats.orders.delivered, icon: CheckCircle, color: "text-green-600", bg: "bg-green-50" },
    { label: "Cancelled", count: stats.orders.cancelled, icon: XCircle, color: "text-red-500", bg: "bg-red-50" },
  ];

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      {/* Page header */}
      <div>
        <h1 className="font-display text-2xl font-bold text-[#203B29]">
          Welcome back, {session?.user?.name || "Admin"}
        </h1>
        <p className="text-sm text-[#77736B] mt-1">
          Here&apos;s what&apos;s happening with South Quality Cane Furniture today.
        </p>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.title}
              className="bg-white rounded-xl border border-[#E5D9C9] p-5 hover:shadow-card transition-shadow"
            >
              <div className="flex items-start justify-between mb-4">
                <div>
                  <p className="text-xs font-medium text-[#77736B] mb-1">{card.title}</p>
                  <p className="text-2xl font-bold text-[#25251F]">{card.value}</p>
                </div>
                <div className={`w-10 h-10 rounded-lg ${card.color} flex items-center justify-center`}>
                  <Icon size={18} />
                </div>
              </div>
              <p className="text-xs text-[#77736B]">{card.sub}</p>
            </div>
          );
        })}
      </div>

      {/* Order status overview */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-semibold text-[#203B29]">Order Status Overview</h2>
          <Link
            href="/admin/orders"
            className="text-sm text-[#B88753] hover:text-[#9A6E3E] flex items-center gap-1"
          >
            View all
            <ArrowUpRight size={14} />
          </Link>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
          {orderStatusCards.map((card) => {
            const Icon = card.icon;
            return (
              <Link
                key={card.label}
                href={`/admin/orders?status=${card.label.toLowerCase()}`}
                className={`${card.bg} rounded-xl p-4 border border-transparent hover:border-[#E5D9C9] hover:shadow-sm transition-all group`}
              >
                <Icon size={20} className={`${card.color} mb-3`} />
                <p className="text-xl font-bold text-[#25251F]">{card.count}</p>
                <p className={`text-xs font-medium ${card.color} mt-0.5`}>{card.label}</p>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Quick actions */}
      <div>
        <h2 className="text-base font-semibold text-[#203B29] mb-4">Quick Actions</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { label: "Add Product", href: "/admin/products/new", icon: Package },
            { label: "Process Order", href: "/admin/orders?status=pending", icon: ShoppingCart },
            { label: "Create Coupon", href: "/admin/promotions/coupons/new", icon: AlertTriangle },
            { label: "Update Inventory", href: "/admin/inventory", icon: Boxes },
          ].map((action) => {
            const Icon = action.icon;
            return (
              <Link
                key={action.label}
                href={action.href}
                className="bg-white border border-[#E5D9C9] hover:border-[#B88753] rounded-xl p-4 flex flex-col items-start gap-2 transition-all hover:shadow-card group"
              >
                <div className="w-9 h-9 rounded-lg bg-[#EFE3D3] group-hover:bg-[#203B29] flex items-center justify-center transition-colors">
                  <Icon size={16} className="text-[#B88753] group-hover:text-[#F8F3EB] transition-colors" />
                </div>
                <p className="text-sm font-medium text-[#203B29]">{action.label}</p>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Important notices */}
      <div className="bg-[#EFE3D3] border border-[#E5D9C9] rounded-xl p-5">
        <div className="flex items-start gap-3">
          <AlertTriangle size={18} className="text-[#B88753] mt-0.5 shrink-0" />
          <div>
            <p className="text-sm font-semibold text-[#203B29] mb-1">Database Connection Required</p>
            <p className="text-sm text-[#77736B]">
              All statistics above will show actual data once the MySQL database is connected.
              Configure <code className="text-xs bg-white px-1 py-0.5 rounded">DATABASE_URL</code> in your{" "}
              <code className="text-xs bg-white px-1 py-0.5 rounded">.env</code> file and run{" "}
              <code className="text-xs bg-white px-1 py-0.5 rounded">npx prisma migrate dev</code> to initialize the schema.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

// Local icon used in quick actions (defined here to avoid import issues)
function Boxes({ size, className }: { size: number; className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M2.97 12.92A2 2 0 0 0 2 14.63v3.24a2 2 0 0 0 .97 1.71l3 1.8a2 2 0 0 0 2.06 0L12 19v-5.5l-5-3-4.03 2.42Z" />
      <path d="m7 16.5-4.74-2.85" />
      <path d="m7 16.5 5-3" />
      <path d="M7 16.5v5.17" />
      <path d="M12 13.5V19l3.97 2.38a2 2 0 0 0 2.06 0l3-1.8a2 2 0 0 0 .97-1.71v-3.24a2 2 0 0 0-.97-1.71L17 10.5l-5 3Z" />
      <path d="m17 16.5-5-3" />
      <path d="m17 16.5 4.74-2.85" />
      <path d="M17 16.5v5.17" />
      <path d="M7.97 4.42A2 2 0 0 0 7 6.13v4.37l5 3 5-3V6.13a2 2 0 0 0-.97-1.71l-3-1.8a2 2 0 0 0-2.06 0l-3 1.8Z" />
      <path d="M12 8 7.26 5.15" />
      <path d="m12 8 4.74-2.85" />
      <path d="M12 13.5V8" />
    </svg>
  );
}
