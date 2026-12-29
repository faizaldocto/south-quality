import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function AdminCustomersPage() {
  const customers = await db.user.findMany({
    where: { role: "CUSTOMER" },
    include: {
      orders: { select: { total: true } },
    },
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#203B29]">Customers</h1>
        <p className="text-sm text-[#77736B] mt-1">
          Registered customer accounts and their order history summary.
        </p>
      </div>

      <div className="bg-white rounded-xl border border-[#E5D9C9] overflow-hidden shadow-xs">
        {customers.length === 0 ? (
          <div className="p-12 text-center text-sm text-[#77736B]">
            No registered customers yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-[#EFE3D3]/60 border-b border-[#E5D9C9] text-left text-xs uppercase tracking-wider text-[#5E4022]">
                <tr>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Email</th>
                  <th className="px-4 py-3">Phone</th>
                  <th className="px-4 py-3">Orders</th>
                  <th className="px-4 py-3">Total Spent</th>
                  <th className="px-4 py-3">Joined</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFE3D3]">
                {customers.map((c) => {
                  const spent = c.orders.reduce((sum, o) => sum + Number(o.total), 0);
                  return (
                    <tr key={c.id} className="hover:bg-[#FAF6F0]/70">
                      <td className="px-4 py-3 font-medium text-[#203B29]">
                        {c.name || "Customer"}
                      </td>
                      <td className="px-4 py-3 text-[#5B564E]">{c.email || "—"}</td>
                      <td className="px-4 py-3 text-[#5B564E]">{c.phone || "—"}</td>
                      <td className="px-4 py-3">{c.orders.length}</td>
                      <td className="px-4 py-3 font-medium">
                        ₹{spent.toLocaleString("en-IN")}
                      </td>
                      <td className="px-4 py-3 text-xs text-[#77736B]">
                        {new Date(c.createdAt).toLocaleDateString("en-IN")}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
