"use client";
import { useDemo } from "@/components/demo/demo-provider";
import { changeFilter, contextualTreaties } from "@/lib/portfolio/filters";
import type { PortfolioFilters } from "@/lib/portfolio/contracts";

export function PortfolioFiltersBar() {
  const { catalog, filters, setFilters, isRegisterView } = useDemo();
  if (!catalog)
    return (
      <span className="text-xs text-muted-foreground">Loading scope…</span>
    );
  const options: Array<{
    key: keyof PortfolioFilters;
    label: string;
    entries: Array<{ id: string; name: string }>;
  }> = [
    {
      key: "cedant",
      label: "Cedant",
      entries: [{ id: "all", name: "All Cedants" }, ...catalog.cedants],
    },
    {
      key: "businessLine",
      label: "Business line",
      entries: [
        { id: "all", name: "All business lines" },
        ...catalog.businessLines,
      ],
    },
    {
      key: "treaty",
      label: "Treaty reference",
      entries: [
        { id: "all", name: "All treaty references" },
        ...contextualTreaties(catalog, filters).map((t) => ({
          ...t,
          name: `${t.cedantId === "bahtera" ? "Bahtera" : "Cakrawala"} · ${t.name}`,
        })),
      ],
    },
    {
      key: "period",
      label: "Quarter",
      entries: [
        ...(isRegisterView ? [{ id: "all", name: "All quarters" }] : []),
        ...catalog.periods.map((p) => ({ id: p.id, name: p.label })),
      ],
    },
  ];
  return (
    <div
      className="flex min-w-0 flex-wrap gap-x-4 gap-y-3"
      aria-label="Portfolio filters"
    >
      {options.map(({ key, label, entries }) => (
        <label
          key={key}
          className="grid min-w-0 gap-1 text-[10px] font-medium tracking-[0.08em] text-muted-foreground uppercase"
        >
          {label}
          <select
            aria-label={label}
            value={filters[key]}
            onChange={(event) =>
              setFilters(changeFilter(filters, key, event.target.value))
            }
            className="reveal-scope-select h-8 max-w-[210px] min-w-0 rounded-none border-0 border-b border-border bg-transparent pr-5 text-[13px] font-medium tracking-normal text-foreground normal-case outline-none focus:border-primary focus:ring-1 focus:ring-primary"
          >
            {!entries.some((e) => e.id === filters[key]) && (
              <option value={filters[key]}>Invalid scope</option>
            )}
            {entries.map((entry) => (
              <option key={entry.id} value={entry.id}>
                {entry.name}
              </option>
            ))}
          </select>
        </label>
      ))}
    </div>
  );
}
