"use client";

import { useState } from "react";
import { Check } from "lucide-react";

interface SettingRow {
  key: string;
  label: string;
  group: string;
  value: string | number | boolean;
}

export function SettingsManager({ initialSettings }: { initialSettings: SettingRow[] }) {
  const [settings, setSettings] = useState(initialSettings);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  function updateValue(key: string, val: string | number | boolean) {
    setSettings((prev) =>
      prev.map((s) => (s.key === key ? { ...s, value: val } : s))
    );
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setSaved(false);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          settings: settings.map((s) => ({ key: s.key, value: s.value })),
        }),
      });
      if (res.ok) {
        setSaved(true);
        setTimeout(() => setSaved(false), 2500);
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#203B29]">Store Settings</h1>
        <p className="text-sm text-[#77736B] mt-1">
          Configure store details, checkout rules, and shipping / free-delivery thresholds.
        </p>
      </div>

      <form
        onSubmit={handleSave}
        className="bg-white rounded-xl border border-[#E5D9C9] p-6 shadow-xs space-y-5"
      >
        {settings.map((s) => (
          <div key={s.key} className="grid grid-cols-1 sm:grid-cols-3 gap-2 sm:gap-4 items-center">
            <div>
              <label className="block text-sm font-medium text-[#203B29]">
                {s.label}
              </label>
              <span className="text-xs text-[#77736B] font-mono">{s.key}</span>
            </div>
            <div className="sm:col-span-2">
              {typeof s.value === "boolean" ? (
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={s.value}
                    onChange={(e) => updateValue(s.key, e.target.checked)}
                    className="w-4 h-4 accent-[#203B29]"
                  />
                  <span className="text-sm text-[#25251F]">
                    {s.value ? "Enabled" : "Disabled"}
                  </span>
                </label>
              ) : typeof s.value === "number" ? (
                <input
                  type="number"
                  value={s.value}
                  onChange={(e) => updateValue(s.key, Number(e.target.value))}
                  className="w-full border border-[#E5D9C9] rounded-lg px-3.5 py-2 text-sm text-[#25251F]"
                />
              ) : (
                <input
                  type="text"
                  value={String(s.value ?? "")}
                  onChange={(e) => updateValue(s.key, e.target.value)}
                  className="w-full border border-[#E5D9C9] rounded-lg px-3.5 py-2 text-sm text-[#25251F]"
                />
              )}
            </div>
          </div>
        ))}

        <div className="pt-3 border-t border-[#EFE3D3] flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-[#203B29] hover:bg-[#172C1E] text-white text-sm font-medium cursor-pointer disabled:opacity-60"
          >
            {saved ? (
              <>
                <Check size={16} /> Settings Saved
              </>
            ) : saving ? (
              "Saving..."
            ) : (
              "Save All Settings"
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
