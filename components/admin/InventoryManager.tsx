"use client";

import { useState } from "react";
import { AlertTriangle, Check, Search } from "lucide-react";

interface InventoryRow {
  id: string;
  productName: string;
  sku: string;
  quantity: number;
  lowStockThreshold: number;
  trackInventory: boolean;
}

export function InventoryManager({ initialItems }: { initialItems: InventoryRow[] }) {
  const [items, setItems] = useState(initialItems);
  const [search, setSearch] = useState("");
  const [savedId, setSavedId] = useState<string | null>(null);

  const filtered = items.filter(
    (i) =>
      !search.trim() ||
      i.productName.toLowerCase().includes(search.toLowerCase()) ||
      i.sku.toLowerCase().includes(search.toLowerCase())
  );

  async function saveRow(item: InventoryRow) {
    const res = await fetch("/api/admin/inventory", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        inventoryId: item.id,
        quantity: item.quantity,
        lowStockThreshold: item.lowStockThreshold,
      }),
    });
    if (res.ok) {
      setSavedId(item.id);
      setTimeout(() => setSavedId(null), 2000);
    }
  }

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#203B29]">Inventory</h1>
        <p className="text-sm text-[#77736B] mt-1">
          Update stock quantities and low-stock alert thresholds across your catalog.
        </p>
      </div>

      <div className="relative max-w-md">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#77736B]" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search product or SKU..."
          className="w-full pl-9 pr-4 py-2 rounded-lg border border-[#E5D9C9] bg-white text-sm text-[#25251F]"
        />
      </div>

      <div className="bg-white rounded-xl border border-[#E5D9C9] overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-[#EFE3D3]/60 border-b border-[#E5D9C9] text-left text-xs uppercase tracking-wider text-[#5E4022]">
              <tr>
                <th className="px-4 py-3">Product</th>
                <th className="px-4 py-3">SKU</th>
                <th className="px-4 py-3">Stock Quantity</th>
                <th className="px-4 py-3">Low Stock Alert</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFE3D3]">
              {filtered.map((item) => {
                const isLow = item.quantity <= item.lowStockThreshold;
                return (
                  <tr key={item.id} className="hover:bg-[#FAF6F0]/70">
                    <td className="px-4 py-3 font-medium text-[#203B29]">{item.productName}</td>
                    <td className="px-4 py-3 text-xs text-[#77736B]">{item.sku}</td>
                    <td className="px-4 py-3">
                      <input
                        type="number"
                        min={0}
                        value={item.quantity}
                        onChange={(e) =>
                          setItems((prev) =>
                            prev.map((x) =>
                              x.id === item.id ? { ...x, quantity: Number(e.target.value) } : x
                            )
                          )
                        }
                        className="w-24 border border-[#E5D9C9] rounded-md px-2.5 py-1 text-sm text-[#25251F]"
                      />
                    </td>
                    <td className="px-4 py-3">
                      <input
                        type="number"
                        min={0}
                        value={item.lowStockThreshold}
                        onChange={(e) =>
                          setItems((prev) =>
                            prev.map((x) =>
                              x.id === item.id
                                ? { ...x, lowStockThreshold: Number(e.target.value) }
                                : x
                            )
                          )
                        }
                        className="w-24 border border-[#E5D9C9] rounded-md px-2.5 py-1 text-sm text-[#25251F]"
                      />
                    </td>
                    <td className="px-4 py-3">
                      {item.quantity === 0 ? (
                        <span className="inline-flex items-center gap-1 text-xs font-medium px-2.5 py-0.5 rounded-full bg-red-100 text-red-700">
                          Out of Stock
                        </span>
                      ) : isLow ? (
                        <span className="inline-flex items-center gap-1 text-xs font-medium px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800">
                          <AlertTriangle size={12} /> Low Stock
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-xs font-medium px-2.5 py-0.5 rounded-full bg-green-100 text-green-800">
                          In Stock
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => saveRow(item)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#203B29] hover:bg-[#172C1E] text-white text-xs font-medium cursor-pointer"
                      >
                        {savedId === item.id ? (
                          <>
                            <Check size={13} /> Saved
                          </>
                        ) : (
                          "Update"
                        )}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
