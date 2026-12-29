"use client";

import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";

interface CouponRow {
  id: string;
  code: string;
  title: string;
  type: string;
  value: number;
  minCartValue: number | null;
  freeShipping: boolean;
  isActive: boolean;
  currentUsageCount: number;
}

export function PromotionsManager({ initialCoupons }: { initialCoupons: CouponRow[] }) {
  const [coupons, setCoupons] = useState(initialCoupons);
  const [code, setCode] = useState("");
  const [title, setTitle] = useState("");
  const [type, setType] = useState("PERCENTAGE");
  const [value, setValue] = useState("10");
  const [minCartValue, setMinCartValue] = useState("");
  const [freeShipping, setFreeShipping] = useState(false);

  async function createCoupon(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/promotions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        code,
        title,
        type,
        value: Number(value),
        minCartValue: minCartValue ? Number(minCartValue) : null,
        freeShipping,
      }),
    });
    if (res.ok) {
      const data = await res.json();
      const c = data.coupon;
      setCoupons((prev) => [
        {
          id: c.id,
          code: c.code,
          title: c.title,
          type: c.type,
          value: Number(c.value),
          minCartValue: c.minCartValue ? Number(c.minCartValue) : null,
          freeShipping: c.freeShipping,
          isActive: c.isActive,
          currentUsageCount: c.currentUsageCount,
        },
        ...prev,
      ]);
      setCode("");
      setTitle("");
      setMinCartValue("");
      setFreeShipping(false);
    }
  }

  async function toggleActive(id: string, isActive: boolean) {
    setCoupons((prev) => prev.map((c) => (c.id === id ? { ...c, isActive } : c)));
    await fetch("/api/admin/promotions", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, isActive }),
    });
  }

  async function deleteCoupon(id: string) {
    setCoupons((prev) => prev.filter((c) => c.id !== id));
    await fetch(`/api/admin/promotions?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#203B29]">Promotions &amp; Coupons</h1>
        <p className="text-sm text-[#77736B] mt-1">
          Create discount codes, free-shipping offers, and manage active promotions.
        </p>
      </div>

      <form
        onSubmit={createCoupon}
        className="bg-white rounded-xl border border-[#E5D9C9] p-5 shadow-xs space-y-4"
      >
        <h2 className="font-display text-lg font-semibold text-[#203B29]">Create New Coupon</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <input
            type="text"
            required
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            placeholder="Code (e.g. CANE10)"
            className="border border-[#E5D9C9] rounded-lg px-3 py-2 text-sm"
          />
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Title (e.g. 10% Off)"
            className="border border-[#E5D9C9] rounded-lg px-3 py-2 text-sm"
          />
          <select
            value={type}
            onChange={(e) => setType(e.target.value)}
            className="border border-[#E5D9C9] rounded-lg px-3 py-2 text-sm"
          >
            <option value="PERCENTAGE">Percentage (%)</option>
            <option value="FIXED_AMOUNT">Fixed Amount (₹)</option>
            <option value="FREE_SHIPPING">Free Shipping</option>
          </select>
          <input
            type="number"
            min={0}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder="Value"
            className="border border-[#E5D9C9] rounded-lg px-3 py-2 text-sm"
          />
          <input
            type="number"
            min={0}
            value={minCartValue}
            onChange={(e) => setMinCartValue(e.target.value)}
            placeholder="Min Cart (₹)"
            className="border border-[#E5D9C9] rounded-lg px-3 py-2 text-sm"
          />
        </div>
        <div className="flex items-center justify-between">
          <label className="inline-flex items-center gap-2 text-sm text-[#25251F] cursor-pointer">
            <input
              type="checkbox"
              checked={freeShipping}
              onChange={(e) => setFreeShipping(e.target.checked)}
              className="w-4 h-4 accent-[#203B29]"
            />
            Includes Free Shipping
          </label>
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#203B29] hover:bg-[#172C1E] text-white text-sm font-medium cursor-pointer"
          >
            <Plus size={16} /> Create Coupon
          </button>
        </div>
      </form>

      <div className="bg-white rounded-xl border border-[#E5D9C9] overflow-hidden shadow-xs">
        {coupons.length === 0 ? (
          <div className="p-10 text-center text-sm text-[#77736B]">
            No coupons created yet.
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-[#EFE3D3]/60 border-b border-[#E5D9C9] text-left text-xs uppercase tracking-wider text-[#5E4022]">
              <tr>
                <th className="px-4 py-3">Code</th>
                <th className="px-4 py-3">Title</th>
                <th className="px-4 py-3">Discount</th>
                <th className="px-4 py-3">Min Cart</th>
                <th className="px-4 py-3 text-center">Active</th>
                <th className="px-4 py-3 text-right">Delete</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFE3D3]">
              {coupons.map((c) => (
                <tr key={c.id} className="hover:bg-[#FAF6F0]/70">
                  <td className="px-4 py-3 font-mono font-semibold text-[#203B29]">{c.code}</td>
                  <td className="px-4 py-3">{c.title}</td>
                  <td className="px-4 py-3">
                    {c.type === "PERCENTAGE"
                      ? `${c.value}%`
                      : c.type === "FREE_SHIPPING"
                      ? "Free Shipping"
                      : `₹${c.value}`}
                  </td>
                  <td className="px-4 py-3 text-[#77736B]">
                    {c.minCartValue ? `₹${c.minCartValue.toLocaleString("en-IN")}` : "—"}
                  </td>
                  <td className="px-4 py-3 text-center">
                    <input
                      type="checkbox"
                      checked={c.isActive}
                      onChange={(e) => toggleActive(c.id, e.target.checked)}
                      className="w-4 h-4 accent-[#203B29] cursor-pointer"
                    />
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => deleteCoupon(c.id)}
                      className="text-red-600 hover:text-red-800 p-1 cursor-pointer"
                      aria-label={`Delete ${c.code}`}
                    >
                      <Trash2 size={16} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
