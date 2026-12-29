import { db } from "@/lib/db";
import { SettingsManager } from "@/components/admin/SettingsManager";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const settings = await db.siteSetting.findMany({
    orderBy: [{ group: "asc" }, { key: "asc" }],
  });

  const rows = settings.map((s) => ({
    key: s.key,
    label: s.label || s.key,
    group: s.group,
    value: s.value as string | number | boolean,
  }));

  return <SettingsManager initialSettings={rows} />;
}
