"use client";

import { useState } from "react";
import { Check } from "lucide-react";

interface PaymentRow {
  id: string;
  method: string;
  displayName: string;
  isEnabled: boolean;
  minAmount: number | null;
  maxAmount: number | null;
}

export function PaymentsManager({ initialSettings }: { initialSettings: PaymentRow[] }) {
  const [settings, setSettings] = useState(initialSettings);
  const [savedId, setSavedId] = useState<string | null>(null);

  async function saveSetting(row: PaymentRow) {
    const res = await fetch("/api/admin/payments", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(row),
    });
    if (res.ok) {
      setSavedId(row.id);
      setTimeout(() => setSavedId(null), 2000);
    }
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#203B29]">Payment Methods</h1>
        <p className="text-sm text-[#77736B] mt-1">
          Enable or disable checkout payment options and set min/max order limits.
        </p>
      </div>

      <div className="space-y-3">
        {settings.map((s) => (
          <div
            key={s.id}
            className="bg-white rounded-xl border border-[#E5D9C9] p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div className="flex items-center gap-3">
              <input
                type="checkbox"
                checked={s.isEnabled}
                onChange={(e) => {
                  const next = { ...s, isEnabled: e.target.checked };
                  setSettings((prev) => prev.map((x) => (x.id === s.id ? next : x)));
                  saveSetting(next);
                }}
                className="w-4 h-4 accent-[#203B29] cursor-pointer"
              />
              <div>
                <div className="font-semibold text-[#203B29]">{s.displayName}</div>
                <div className="text-xs text-[#77736B]">{s.method}</div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div>
                <label className="block text-[0.7rem] text-[#77736B]">Min (₹)</label>
                <input
                  type="number"
                  value={s.minAmount ?? ""}
                  onChange={(e) =>
                    setSettings((prev) =>
                      prev.map((x) =>
                        x.id === s.id
                          ? { ...x, minAmount: e.target.value === "" ? null : Number(e.target.value) }
                          : x
                      )
                    )
                  }
                  placeholder="0"
                  className="w-24 border border-[#E5D9C9] rounded-md px-2.5 py-1 text-sm"
                />
              </div>
              <div>
                <label className="block text-[0.7rem] text-[#77736B]">Max (₹)</label>
                <input
                  type="number"
                  value={s.maxAmount ?? ""}
                  onChange={(e) =>
                    setSettings((prev) =>
                      prev.map((x) =>
                        x.id === s.id
                          ? { ...x, maxAmount: e.target.value === "" ? null : Number(e.target.value) }
                          : x
                      )
                    )
                  }
                  placeholder="No limit"
                  className="w-28 border border-[#E5D9C9] rounded-md px-2.5 py-1 text-sm"
                />
              </div>
              <button
                type="button"
                onClick={() => saveSetting(s)}
                className="mt-4 inline-flex items-center gap-1 px-3.5 py-1.5 rounded-lg bg-[#203B29] hover:bg-[#172C1E] text-white text-xs font-medium cursor-pointer"
              >
                {savedId === s.id ? (
                  <>
                    <Check size={13} /> Saved
                  </>
                ) : (
                  "Save"
                )}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
