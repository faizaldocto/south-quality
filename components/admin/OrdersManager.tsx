"use client";

import { useState } from "react";
import { Search } from "lucide-react";

interface OrderRow {
  id: string;
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  total: number;
  status: string;
  paymentStatus: string;
  paymentMethod: string;
  itemCount: number;
  createdAt: string;
}

const ORDER_STATUSES = [
  "PENDING",
  "CONFIRMED",
  "PROCESSING",
  "MANUFACTURING",
  "READY_TO_DISPATCH",
  "SHIPPED",
  "OUT_FOR_DELIVERY",
  "DELIVERED",
  "CANCELLED",
];

const PAYMENT_STATUSES = ["PENDING", "AWAITING_PAYMENT", "PAID", "FAILED", "REFUNDED"];

export function OrdersManager({ initialOrders }: { initialOrders: OrderRow[] }) {
  const [orders, setOrders] = useState(initialOrders);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [busyId, setBusyId] = useState<string | null>(null);

  const filtered = orders.filter((o) => {
    const matchSearch =
      !search.trim() ||
      o.orderNumber.toLowerCase().includes(search.toLowerCase()) ||
      o.customerName.toLowerCase().includes(search.toLowerCase()) ||
      o.customerPhone.includes(search);
    const matchStatus = statusFilter === "ALL" || o.status === statusFilter;
    return matchSearch && matchStatus;
  });

  async function updateOrder(orderId: string, patch: { status?: string; paymentStatus?: string }) {
    setBusyId(orderId);
    setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, ...patch } : o)));
    try {
      await fetch("/api/admin/orders", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId, ...patch }),
      });
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#203B29]">Orders</h1>
        <p className="text-sm text-[#77736B] mt-1">
          Track customer orders, update fulfillment status, and manage payment states.
        </p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#77736B]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by order #, customer name, or phone..."
            className="w-full pl-9 pr-4 py-2 rounded-lg border border-[#E5D9C9] bg-white text-sm text-[#25251F]"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3.5 py-2 rounded-lg border border-[#E5D9C9] bg-white text-sm text-[#25251F]"
        >
          <option value="ALL">All Statuses ({orders.length})</option>
          {ORDER_STATUSES.map((s) => (
            <option key={s} value={s}>{s.replaceAll("_", " ")}</option>
          ))}
        </select>
      </div>

      <div className="bg-white rounded-xl border border-[#E5D9C9] overflow-hidden shadow-xs">
        {filtered.length === 0 ? (
          <div className="p-12 text-center text-sm text-[#77736B]">
            No orders found yet. Orders placed on the storefront will appear here.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-[#EFE3D3]/60 border-b border-[#E5D9C9] text-left text-xs uppercase tracking-wider text-[#5E4022]">
                <tr>
                  <th className="px-4 py-3">Order</th>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Items</th>
                  <th className="px-4 py-3">Total</th>
                  <th className="px-4 py-3">Order Status</th>
                  <th className="px-4 py-3">Payment Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFE3D3]">
                {filtered.map((o) => (
                  <tr key={o.id} className="hover:bg-[#FAF6F0]/70">
                    <td className="px-4 py-3">
                      <div className="font-semibold text-[#203B29]">{o.orderNumber}</div>
                      <div className="text-xs text-[#77736B]">{o.createdAt}</div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-medium text-[#25251F]">{o.customerName}</div>
                      <div className="text-xs text-[#77736B]">{o.customerPhone}</div>
                    </td>
                    <td className="px-4 py-3 text-[#5B564E]">{o.itemCount}</td>
                    <td className="px-4 py-3 font-semibold text-[#25251F]">
                      ₹{o.total.toLocaleString("en-IN")}
                    </td>
                    <td className="px-4 py-3">
                      <select
                        value={o.status}
                        disabled={busyId === o.id}
                        onChange={(e) => updateOrder(o.id, { status: e.target.value })}
                        className="border border-[#E5D9C9] rounded-md px-2.5 py-1 text-xs bg-white text-[#25251F]"
                      >
                        {ORDER_STATUSES.map((s) => (
                          <option key={s} value={s}>{s.replaceAll("_", " ")}</option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-3">
                      <select
                        value={o.paymentStatus}
                        disabled={busyId === o.id}
                        onChange={(e) => updateOrder(o.id, { paymentStatus: e.target.value })}
                        className="border border-[#E5D9C9] rounded-md px-2.5 py-1 text-xs bg-white text-[#25251F]"
                      >
                        {PAYMENT_STATUSES.map((s) => (
                          <option key={s} value={s}>{s.replaceAll("_", " ")}</option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
