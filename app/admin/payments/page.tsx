import { db } from "@/lib/db";
import { PaymentsManager } from "@/components/admin/PaymentsManager";

export const dynamic = "force-dynamic";

export default async function AdminPaymentsPage() {
  const settings = await db.paymentSetting.findMany({
    orderBy: { sortOrder: "asc" },
  });

  const rows = settings.map((s) => ({
    id: s.id,
    method: s.method,
    displayName: s.displayName,
    isEnabled: s.isEnabled,
    minAmount: s.minAmount ? Number(s.minAmount) : null,
    maxAmount: s.maxAmount ? Number(s.maxAmount) : null,
  }));

  return <PaymentsManager initialSettings={rows} />;
}
