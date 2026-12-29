import { db } from "@/lib/db";
import { InventoryManager } from "@/components/admin/InventoryManager";

export const dynamic = "force-dynamic";

export default async function AdminInventoryPage() {
  const inventory = await db.inventory.findMany({
    where: { productId: { not: null } },
    include: {
      product: { select: { name: true, sku: true } },
    },
    orderBy: { quantity: "asc" },
  });

  const rows = inventory.map((inv) => ({
    id: inv.id,
    productName: inv.product?.name ?? "Unknown Product",
    sku: inv.product?.sku ?? "—",
    quantity: inv.quantity,
    lowStockThreshold: inv.lowStockThreshold,
    trackInventory: inv.trackInventory,
  }));

  return <InventoryManager initialItems={rows} />;
}
