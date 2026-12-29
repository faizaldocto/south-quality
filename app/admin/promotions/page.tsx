import { db } from "@/lib/db";
import { PromotionsManager } from "@/components/admin/PromotionsManager";

export const dynamic = "force-dynamic";

export default async function AdminPromotionsPage() {
  const coupons = await db.coupon.findMany({
    orderBy: { createdAt: "desc" },
  });

  const rows = coupons.map((c) => ({
    id: c.id,
    code: c.code,
    title: c.title,
    type: c.type,
    value: Number(c.value),
    minCartValue: c.minCartValue ? Number(c.minCartValue) : null,
    freeShipping: c.freeShipping,
    isActive: c.isActive,
    currentUsageCount: c.currentUsageCount,
  }));

  return <PromotionsManager initialCoupons={rows} />;
}
