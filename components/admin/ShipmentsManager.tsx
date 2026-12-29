"use client";

import { useState } from "react";
import { Check } from "lucide-react";

interface ZoneRow {
  id: string;
  name: string;
  baseCharge: number;
  freeShippingAbove: number | null;
  estimatedDays: number;
  codAvailable: boolean;
  isActive: boolean;
}

interface CourierRow {
  id: string;
  name: string;
  code: string;
  isActive: boolean;
  supportsCOD: boolean;
}

export function ShipmentsManager({
  initialZones,
  initialCouriers,
}: {
  initialZones: ZoneRow[];
  initialCouriers: CourierRow[];
}) {
  const [zones, setZones] = useState(initialZones);
  const [couriers, setCouriers] = useState(initialCouriers);
  const [savedId, setSavedId] = useState<string | null>(null);

  async function saveZone(z: ZoneRow) {
    const res = await fetch("/api/admin/shipments", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "zone", ...z }),
    });
    if (res.ok) {
      setSavedId(z.id);
      setTimeout(() => setSavedId(null), 2000);
    }
  }

  async function toggleCourier(c: CourierRow, patch: Partial<CourierRow>) {
    const next = { ...c, ...patch };
    setCouriers((prev) => prev.map((x) => (x.id === c.id ? next : x)));
    await fetch("/api/admin/shipments", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "courier", id: c.id, ...patch }),
    });
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#203B29]">
          Shipments &amp; Delivery Zones
        </h1>
        <p className="text-sm text-[#77736B] mt-1">
          Configure courier partners, delivery charges, free-shipping thresholds, and COD availability.
        </p>
      </div>

      {/* Delivery Zones */}
      <div className="space-y-3">
        <h2 className="font-display text-lg font-semibold text-[#203B29]">Delivery Zones</h2>
        {zones.map((z) => (
          <div
            key={z.id}
            className="bg-white rounded-xl border border-[#E5D9C9] p-5 shadow-xs space-y-4"
          >
            <div className="flex items-center justify-between flex-wrap gap-3">
              <div className="font-semibold text-[#203B29]">{z.name}</div>
              <div className="flex items-center gap-4 text-sm">
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={z.codAvailable}
                    onChange={(e) =>
                      setZones((prev) =>
                        prev.map((x) => (x.id === z.id ? { ...x, codAvailable: e.target.checked } : x))
                      )
                    }
                    className="w-4 h-4 accent-[#203B29]"
                  />
                  COD Available
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={z.isActive}
                    onChange={(e) =>
                      setZones((prev) =>
                        prev.map((x) => (x.id === z.id ? { ...x, isActive: e.target.checked } : x))
                      )
                    }
                    className="w-4 h-4 accent-[#203B29]"
                  />
                  Active
                </label>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
              <div>
                <label className="block text-xs text-[#77736B] mb-1">Base Charge (₹)</label>
                <input
                  type="number"
                  min={0}
                  value={z.baseCharge}
                  onChange={(e) =>
                    setZones((prev) =>
                      prev.map((x) => (x.id === z.id ? { ...x, baseCharge: Number(e.target.value) } : x))
                    )
                  }
                  className="w-full border border-[#E5D9C9] rounded-lg px-3 py-1.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs text-[#77736B] mb-1">
                  Free Shipping Above (₹, blank = none)
                </label>
                <input
                  type="number"
                  min={0}
                  value={z.freeShippingAbove ?? ""}
                  onChange={(e) =>
                    setZones((prev) =>
                      prev.map((x) =>
                        x.id === z.id
                          ? {
                              ...x,
                              freeShippingAbove: e.target.value === "" ? null : Number(e.target.value),
                            }
                          : x
                      )
                    )
                  }
                  placeholder="No free shipping"
                  className="w-full border border-[#E5D9C9] rounded-lg px-3 py-1.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs text-[#77736B] mb-1">Est. Delivery Days</label>
                <input
                  type="number"
                  min={1}
                  value={z.estimatedDays}
                  onChange={(e) =>
                    setZones((prev) =>
                      prev.map((x) =>
                        x.id === z.id ? { ...x, estimatedDays: Number(e.target.value) } : x
                      )
                    )
                  }
                  className="w-full border border-[#E5D9C9] rounded-lg px-3 py-1.5 text-sm"
                />
              </div>
              <button
                type="button"
                onClick={() => saveZone(z)}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-[#203B29] hover:bg-[#172C1E] text-white text-sm font-medium cursor-pointer"
              >
                {savedId === z.id ? (
                  <>
                    <Check size={15} /> Saved
                  </>
                ) : (
                  "Save Zone"
                )}
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Couriers */}
      <div className="space-y-3">
        <h2 className="font-display text-lg font-semibold text-[#203B29]">Courier Partners</h2>
        <div className="bg-white rounded-xl border border-[#E5D9C9] divide-y divide-[#EFE3D3]">
          {couriers.map((c) => (
            <div key={c.id} className="p-4 flex items-center justify-between gap-4">
              <div>
                <div className="font-medium text-[#203B29]">{c.name}</div>
                <div className="text-xs text-[#77736B]">{c.code}</div>
              </div>
              <div className="flex items-center gap-5 text-sm">
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={c.supportsCOD}
                    onChange={(e) => toggleCourier(c, { supportsCOD: e.target.checked })}
                    className="w-4 h-4 accent-[#203B29]"
                  />
                  Supports COD
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={c.isActive}
                    onChange={(e) => toggleCourier(c, { isActive: e.target.checked })}
                    className="w-4 h-4 accent-[#203B29]"
                  />
                  Active
                </label>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
