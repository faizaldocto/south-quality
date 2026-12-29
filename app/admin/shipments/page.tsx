import { db } from "@/lib/db";
import { ShipmentsManager } from "@/components/admin/ShipmentsManager";

export const dynamic = "force-dynamic";

export default async function AdminShipmentsPage() {
  const [zones, couriers] = await Promise.all([
    db.deliveryZone.findMany({ orderBy: { createdAt: "asc" } }),
    db.courier.findMany({ orderBy: { isDefault: "desc" } }),
  ]);

  return (
    <ShipmentsManager
      initialZones={zones.map((z) => ({
        id: z.id,
        name: z.name,
        baseCharge: Number(z.baseCharge),
        freeShippingAbove: z.freeShippingAbove ? Number(z.freeShippingAbove) : null,
        estimatedDays: z.estimatedDays,
        codAvailable: z.codAvailable,
        isActive: z.isActive,
      }))}
      initialCouriers={couriers.map((c) => ({
        id: c.id,
        name: c.name,
        code: c.code,
        isActive: c.isActive,
        supportsCOD: c.supportsCOD,
      }))}
    />
  );
}
