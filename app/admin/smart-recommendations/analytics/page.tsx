import Link from "next/link";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function AdminSwingAnalyticsPage({
  searchParams,
}: {
  searchParams: Promise<{ range?: string }>;
}) {
  const { range = "30d" } = await searchParams;

  const since =
    range === "7d"
      ? new Date(Date.now() - 7 * 86400_000)
      : range === "30d"
        ? new Date(Date.now() - 30 * 86400_000)
        : undefined;

  const dateFilter = since ? { createdAt: { gte: since } } : {};

  const [events, sessions, products] = await Promise.all([
    db.swingRecommendationEvent.findMany({
      where: dateFilter,
      select: { eventType: true, productId: true },
    }),
    db.swingRecommendationSession.findMany({
      where: dateFilter,
      select: { status: true, answersJson: true, recommendedProductIds: true },
    }),
    db.product.findMany({
      where: { category: { slug: "swings" } },
      select: { id: true, name: true, salesCount: true },
    }),
  ]);

  const countEvent = (type: string) =>
    events.filter((e) => e.eventType === type).length;

  const opened = countEvent("OPENED");
  const started = countEvent("STARTED");
  const completed = sessions.filter((s) => s.status === "COMPLETED").length;
  const abandoned = Math.max(0, started - completed);
  const generated = countEvent("GENERATED");
  const clicks = countEvent("PRODUCT_CLICK");
  const addToCarts = countEvent("ADD_TO_CART");
  const purchases = countEvent("PURCHASE");

  // Top selected answers
  const tally = (key: string) => {
    const map = new Map<string, number>();
    for (const s of sessions) {
      const ans = s.answersJson as Record<string, unknown>;
      const val = ans?.[key];
      if (typeof val === "string" && val) {
        map.set(val, (map.get(val) ?? 0) + 1);
      }
    }
    return Array.from(map.entries()).sort((a, b) => b[1] - a[1])[0];
  };

  const topBudget = tally("budget");
  const topType = tally("swingType");
  const topSeating = tally("seating");
  const topStyle = tally("style");

  const productMap = new Map(products.map((p) => [p.id, p]));
  const recCounts = new Map<string, number>();
  for (const s of sessions) {
    const ids = Array.isArray(s.recommendedProductIds)
      ? (s.recommendedProductIds as string[])
      : [];
    for (const id of ids) {
      recCounts.set(id, (recCounts.get(id) ?? 0) + 1);
    }
  }

  const topRecommended = Array.from(recCounts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([id, count]) => ({
      id,
      name: productMap.get(id)?.name ?? id,
      recCount: count,
      clicks: events.filter((e) => e.eventType === "PRODUCT_CLICK" && e.productId === id).length,
      carts: events.filter((e) => e.eventType === "ADD_TO_CART" && e.productId === id).length,
      salesCount: productMap.get(id)?.salesCount ?? 0,
    }));

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#203B29]">
            Smart Recommendations — Analytics
          </h1>
          <p className="text-sm text-[#77736B] mt-1">
            Funnel performance, popular customer preferences, and recommendation conversion metrics.
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs">
          {[
            { key: "7d", label: "Last 7 Days" },
            { key: "30d", label: "Last 30 Days" },
            { key: "all", label: "All Time" },
          ].map((r) => (
            <Link
              key={r.key}
              href={`/admin/smart-recommendations/analytics?range=${r.key}`}
              className={`px-3.5 py-2 rounded-lg border font-medium ${
                range === r.key
                  ? "bg-[#203B29] text-white border-[#203B29]"
                  : "bg-white text-[#203B29] border-[#E5D9C9]"
              }`}
            >
              {r.label}
            </Link>
          ))}
        </div>
      </div>

      {/* Funnel Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: "Opened Finder", val: opened },
          { label: "Started", val: started },
          { label: "Completed", val: completed },
          { label: "Abandoned", val: abandoned },
          { label: "Recommendations Generated", val: generated },
          { label: "Product Clicks", val: clicks },
          { label: "Add to Carts", val: addToCarts },
          { label: "Purchases Attributed", val: purchases },
        ].map((card) => (
          <div key={card.label} className="bg-white rounded-xl border border-[#E5D9C9] p-4">
            <p className="text-xs text-[#77736B]">{card.label}</p>
            <p className="text-2xl font-bold text-[#203B29] mt-1">{card.val}</p>
          </div>
        ))}
      </div>

      {/* Top Selected Preferences */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Most Selected Budget", item: topBudget },
          { label: "Most Selected Swing Type", item: topType },
          { label: "Most Selected Seating", item: topSeating },
          { label: "Most Selected Style", item: topStyle },
        ].map((pref) => (
          <div key={pref.label} className="bg-white rounded-xl border border-[#E5D9C9] p-4">
            <p className="text-xs text-[#77736B]">{pref.label}</p>
            <p className="text-base font-bold text-[#203B29] mt-1">
              {pref.item ? `${pref.item[0].replaceAll("_", " ")} (${pref.item[1]})` : "No data yet"}
            </p>
          </div>
        ))}
      </div>

      {/* Top Recommended Products */}
      <div className="bg-white rounded-xl border border-[#E5D9C9] overflow-hidden">
        <div className="p-5 border-b border-[#EFE3D3]">
          <h2 className="font-display text-lg font-semibold text-[#203B29]">
            Most Frequently Recommended Swings
          </h2>
        </div>
        {topRecommended.length === 0 ? (
          <div className="p-8 text-center text-sm text-[#77736B]">
            No recommendation sessions recorded yet.
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-[#EFE3D3]/60 border-b border-[#E5D9C9] text-left text-xs uppercase text-[#5E4022]">
              <tr>
                <th className="px-4 py-3">Product</th>
                <th className="px-4 py-3 text-center">Recommended</th>
                <th className="px-4 py-3 text-center">Clicks</th>
                <th className="px-4 py-3 text-center">Add to Cart</th>
                <th className="px-4 py-3 text-center">Total Sales</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFE3D3]">
              {topRecommended.map((row) => (
                <tr key={row.id}>
                  <td className="px-4 py-3 font-medium text-[#203B29]">{row.name}</td>
                  <td className="px-4 py-3 text-center">{row.recCount}</td>
                  <td className="px-4 py-3 text-center">{row.clicks}</td>
                  <td className="px-4 py-3 text-center">{row.carts}</td>
                  <td className="px-4 py-3 text-center">{row.salesCount}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
