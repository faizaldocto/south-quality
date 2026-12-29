"use client";

import { useState } from "react";
import { Check } from "lucide-react";

interface SwingConfig {
  isEnabled: boolean;
  minResults: number;
  maxResults: number;
  defaultResults: number;
  weightBudget: number;
  weightStyle: number;
  weightLocation: number;
  weightSeating: number;
  weightSpace: number;
  weightComfort: number;
  weightOther: number;
  includeMadeToOrder: boolean;
  includeOutOfStock: boolean;
  showMatchPercentage: boolean;
  showExplanation: boolean;
}

export function SwingSettingsManager({ initialConfig }: { initialConfig: SwingConfig }) {
  const [cfg, setCfg] = useState(initialConfig);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const totalWeights =
    cfg.weightBudget +
    cfg.weightStyle +
    cfg.weightLocation +
    cfg.weightSeating +
    cfg.weightSpace +
    cfg.weightComfort +
    cfg.weightOther;

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setSaved(false);
    setError(null);
    try {
      const res = await fetch("/api/admin/swing-finder/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(cfg),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to save settings");
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSave} className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#203B29]">
          Smart Recommendations — Settings
        </h1>
        <p className="text-sm text-[#77736B] mt-1">
          Configure Swing Finder availability, result counts, scoring weights, and catalog inclusion rules.
        </p>
      </div>

      {error && (
        <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* General & Display */}
      <div className="bg-white rounded-xl border border-[#E5D9C9] p-6 space-y-4">
        <h2 className="font-display text-lg font-semibold text-[#203B29]">
          General &amp; Display Rules
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
          {[
            ["isEnabled", "Enable Smart Swing Finder"],
            ["showMatchPercentage", "Show Match Percentage"],
            ["showExplanation", "Show Recommendation Explanation"],
            ["includeMadeToOrder", "Include Made-to-Order Swings"],
            ["includeOutOfStock", "Include Out-of-Stock Swings"],
          ].map(([key, label]) => (
            <label key={key} className="inline-flex items-center gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(cfg[key as keyof SwingConfig])}
                onChange={(e) => setCfg({ ...cfg, [key]: e.target.checked })}
                className="w-4 h-4 accent-[#203B29]"
              />
              <span>{label}</span>
            </label>
          ))}
        </div>

        <div className="grid grid-cols-3 gap-4 pt-2">
          <div>
            <label className="block text-xs text-[#77736B] mb-1">Min Results</label>
            <input
              type="number"
              min={1}
              max={10}
              value={cfg.minResults}
              onChange={(e) => setCfg({ ...cfg, minResults: Number(e.target.value) })}
              className="w-full border border-[#E5D9C9] rounded-lg px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs text-[#77736B] mb-1">Default Results</label>
            <input
              type="number"
              min={1}
              max={10}
              value={cfg.defaultResults}
              onChange={(e) => setCfg({ ...cfg, defaultResults: Number(e.target.value) })}
              className="w-full border border-[#E5D9C9] rounded-lg px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs text-[#77736B] mb-1">Max Results</label>
            <input
              type="number"
              min={1}
              max={10}
              value={cfg.maxResults}
              onChange={(e) => setCfg({ ...cfg, maxResults: Number(e.target.value) })}
              className="w-full border border-[#E5D9C9] rounded-lg px-3 py-2 text-sm"
            />
          </div>
        </div>
      </div>

      {/* Scoring Weights */}
      <div className="bg-white rounded-xl border border-[#E5D9C9] p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-semibold text-[#203B29]">
            Scoring Weights
          </h2>
          <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-[#EFE3D3] text-[#203B29]">
            Total Weight: {totalWeights}
          </span>
        </div>
        <p className="text-xs text-[#77736B]">
          Hard safety filters (verified weight capacity, stand requirement, dimensions, budget) are never overridden by soft scores.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            ["weightBudget", "Budget Match"],
            ["weightStyle", "Style Preference"],
            ["weightLocation", "Usage / Location"],
            ["weightSeating", "Seating Capacity"],
            ["weightSpace", "Space Suitability"],
            ["weightComfort", "Comfort Preference"],
            ["weightOther", "Other Preferences"],
          ].map(([key, label]) => (
            <div key={key}>
              <label className="block text-xs font-medium text-[#5B564E] mb-1">
                {label}
              </label>
              <input
                type="number"
                min={0}
                max={100}
                value={Number(cfg[key as keyof SwingConfig])}
                onChange={(e) => setCfg({ ...cfg, [key]: Number(e.target.value) })}
                className="w-full border border-[#E5D9C9] rounded-lg px-3 py-2 text-sm"
              />
            </div>
          ))}
        </div>

        <div className="pt-3 border-t border-[#EFE3D3] flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-[#203B29] hover:bg-[#172C1E] text-white text-sm font-medium cursor-pointer disabled:opacity-60"
          >
            {saved ? (
              <>
                <Check size={16} /> Saved
              </>
            ) : saving ? (
              "Saving..."
            ) : (
              "Save Recommendation Settings"
            )}
          </button>
        </div>
      </div>
    </form>
  );
}
