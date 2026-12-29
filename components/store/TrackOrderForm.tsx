"use client";

import { useState } from "react";
import { Search, Package, Truck, MapPin, CheckCircle, Clock } from "lucide-react";

export function TrackOrderForm() {
  const [query, setQuery] = useState("");
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<null | "not_found" | { found: true; status: string }>(null);

  async function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    if (!query.trim()) return;

    setLoading(true);
    setResult(null);

    try {
      const res = await fetch(`/api/track?q=${encodeURIComponent(query)}&phone=${encodeURIComponent(phone)}`);
      const data = await res.json();

      if (!data.found) {
        setResult("not_found");
      } else {
        setResult({ found: true, status: data.status });
      }
    } catch {
      setResult("not_found");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <h2 className="font-display text-xl font-semibold text-[#203B29] mb-5">
        Track Your Shipment
      </h2>

      <form onSubmit={handleSearch} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-[#25251F] mb-1.5">
            Order Number or Tracking ID
          </label>
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="e.g. SQ-2024-00123"
            required
            className="w-full px-4 py-3 border border-[#E5D9C9] rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#203B29]/20 focus:border-[#203B29] bg-[#F8F3EB]"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-[#25251F] mb-1.5">
            Mobile Number (for verification)
          </label>
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="e.g. 9876543210"
            required
            pattern="[0-9]{10}"
            className="w-full px-4 py-3 border border-[#E5D9C9] rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#203B29]/20 focus:border-[#203B29] bg-[#F8F3EB]"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full flex items-center justify-center gap-2 bg-[#203B29] hover:bg-[#1A3022] disabled:opacity-60 text-[#F8F3EB] font-medium py-3 rounded-lg transition-colors"
        >
          {loading ? (
            <>
              <div className="w-4 h-4 border-2 border-[#F8F3EB]/30 border-t-[#F8F3EB] rounded-full animate-spin" />
              Searching...
            </>
          ) : (
            <>
              <Search size={16} />
              Track Order
            </>
          )}
        </button>
      </form>

      {/* Not found */}
      {result === "not_found" && (
        <div className="mt-5 p-4 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-sm text-red-700 font-medium">Order not found</p>
          <p className="text-xs text-red-600 mt-1">
            Please check your order number and mobile number.
            If you need help, contact us on WhatsApp: +91 97511 41124.
          </p>
        </div>
      )}

      {/* Result placeholder */}
      {result && result !== "not_found" && (
        <div className="mt-6">
          <p className="text-sm text-green-700 font-medium">Order found!</p>
        </div>
      )}

      <p className="text-xs text-[#77736B] mt-4 text-center">
        Your mobile number is used only to verify your identity and is not shared.
      </p>
    </div>
  );
}
