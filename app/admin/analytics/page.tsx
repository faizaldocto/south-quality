import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function AdminAnalyticsPage() {
  const [totalProducts, activeProducts, totalOrders, paidRevenue, categories, topProducts] =
    await Promise.all([
      db.product.count(),
      db.product.count({ where: { status: "ACTIVE" } }),
      db.order.count(),
      db.order.aggregate({ _sum: { total: true }, where: { paymentStatus: "PAID" } }),
      db.category.findMany({
        include: { _count: { select: { products: true } } },
        orderBy: { sortOrder: "asc" },
      }),
      db.product.findMany({
        where: { status: "ACTIVE" },
        orderBy: [{ salesCount: "desc" }, { viewCount: "desc" }],
        take: 10,
        select: { id: true, name: true, sku: true, regularPrice: true, salesCount: true, viewCount: true },
      }),
    ]);

  const revenue = Number(paidRevenue._sum.total ?? 0);

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#203B29]">Analytics</h1>
        <p className="text-sm text-[#77736B] mt-1">
          Catalog distribution, revenue summary, and top performing products.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl border border-[#E5D9C9] p-5">
          <p className="text-xs text-[#77736B]">Total Paid Revenue</p>
          <p className="text-2xl font-bold text-[#203B29] mt-1">
            ₹{revenue.toLocaleString("en-IN")}
          </p>
        </div>
        <div className="bg-white rounded-xl border border-[#E5D9C9] p-5">
          <p className="text-xs text-[#77736B]">Total Orders</p>
          <p className="text-2xl font-bold text-[#203B29] mt-1">{totalOrders}</p>
        </div>
        <div className="bg-white rounded-xl border border-[#E5D9C9] p-5">
          <p className="text-xs text-[#77736B]">Active Products</p>
          <p className="text-2xl font-bold text-[#203B29] mt-1">
            {activeProducts} / {totalProducts}
          </p>
        </div>
        <div className="bg-white rounded-xl border border-[#E5D9C9] p-5">
          <p className="text-xs text-[#77736B]">Categories</p>
          <p className="text-2xl font-bold text-[#203B29] mt-1">{categories.length}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-[#E5D9C9] p-5">
          <h2 className="font-display text-lg font-semibold text-[#203B29] mb-4">
            Products by Category
          </h2>
          <div className="space-y-3">
            {categories.map((c) => (
              <div key={c.id} className="flex items-center justify-between text-sm">
                <span className="text-[#25251F] font-medium">{c.name}</span>
                <span className="px-2.5 py-0.5 rounded-full bg-[#EFE3D3] text-[#203B29] text-xs font-semibold">
                  {c._count.products} products
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-xl border border-[#E5D9C9] p-5">
          <h2 className="font-display text-lg font-semibold text-[#203B29] mb-4">
            Top Catalog Items
          </h2>
          <div className="space-y-2.5">
            {topProducts.map((p) => (
              <div key={p.id} className="flex items-center justify-between text-sm border-b border-[#EFE3D3] pb-2 last:border-0">
                <div>
                  <div className="font-medium text-[#203B29]">{p.name}</div>
                  <div className="text-xs text-[#77736B]">{p.sku}</div>
                </div>
                <div className="text-right">
                  <div className="font-semibold text-[#25251F]">
                    ₹{Number(p.regularPrice).toLocaleString("en-IN")}
                  </div>
                  <div className="text-xs text-[#77736B]">
                    {p.salesCount} sold · {p.viewCount} views
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
