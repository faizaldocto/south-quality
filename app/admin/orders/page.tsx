import { db } from "@/lib/db";
import { OrdersManager } from "@/components/admin/OrdersManager";

export const dynamic = "force-dynamic";

export default async function AdminOrdersPage() {
  const orders = await db.order.findMany({
    include: {
      user: { select: { name: true, phone: true } },
      items: { select: { quantity: true } },
    },
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  const rows = orders.map((o) => {
    const snap = o.shippingAddressSnapshot as { fullName?: string; phone?: string } | null;
    return {
      id: o.id,
      orderNumber: o.orderNumber,
      customerName: o.user?.name || snap?.fullName || o.guestEmail || "Guest Customer",
      customerPhone: o.user?.phone || o.guestPhone || snap?.phone || "—",
      total: Number(o.total),
      status: o.status,
      paymentStatus: o.paymentStatus,
      paymentMethod: o.paymentMethod,
      itemCount: o.items.reduce((sum, item) => sum + item.quantity, 0),
      createdAt: new Date(o.createdAt).toLocaleDateString("en-IN"),
    };
  });

  return <OrdersManager initialOrders={rows} />;
}
