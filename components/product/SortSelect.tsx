"use client";

export function SortSelect({
  options,
  value,
  currentParams,
}: {
  options: { label: string; value: string }[];
  value: string;
  currentParams: Record<string, string | undefined>;
}) {
  return (
    <form>
      {Object.entries(currentParams)
        .filter(([k, v]) => k !== "sort" && k !== "page" && v !== undefined)
        .map(([k, v]) => (
          <input key={k} type="hidden" name={k} value={v} />
        ))}
      <select
        name="sort"
        defaultValue={value}
        onChange={(e) => {
          const form = e.currentTarget.form;
          if (form) form.submit();
        }}
        className="border border-cane-200 rounded-lg px-3 py-1.5 text-sm text-cane-800 bg-white focus:outline-none focus:ring-2 focus:ring-forest-500"
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </form>
  );
}
