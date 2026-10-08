"use client";
import Link from "next/link";
import type { Portfolio } from "@/lib/portfolio/contracts";
import { formatIdr } from "@/lib/demo/format";
import { useDemo } from "@/components/demo/demo-provider";
export function PortfolioAnalytics({ portfolio: p }: { portfolio: Portfolio }) {
  const { filters, setFilters, portfolioHref } = useDemo();
  const max = p.trends.reduce((m, t) => {
    const a = BigInt(t.controlledPremium ?? "0"),
      b = BigInt(t.sourcePremium ?? "0");
    const n = a > b ? a : b;
    return n > m ? n : m;
  }, BigInt(1));
  const ratio = (v: string | null) =>
    v === null ? 0 : Number((BigInt(v) * BigInt(10000)) / max) / 100;
  const priorities = ["Critical", "High", "Normal"].map((label) => ({
    label,
    count: p.workQueue.filter((w) => w.priority === label).length,
  }));
  const ages = [
    ["0–3 simulation days", 0, 3],
    ["4–7 simulation days", 4, 7],
    ["8+ simulation days", 8, Infinity],
  ] as const;
  const categories = [...new Set(p.workQueue.map((w) => w.category))];
  return (
    <div className="grid grid-cols-12 gap-5">
      <section
        className="ops-panel col-span-12 p-5 xl:col-span-8"
        aria-labelledby="premium-trend"
      >
        <div className="flex flex-wrap justify-between gap-2">
          <div>
            <h2 id="premium-trend" className="text-sm font-semibold">
              Quarterly premium observations
            </h2>
            <p className="mt-1 text-[11px] text-muted-foreground">
              6 quarters · selected cedant / product · SYNTHETIC SANDBOX DATA or
              separately imported premiums
            </p>
          </div>
          <div className="flex gap-3 text-[11px]">
            <span>
              <i className="mr-1 inline-block size-2 rounded-sm bg-slate-300" />
              Reported
            </span>
            <span>
              <i className="mr-1 inline-block size-2 rounded-sm bg-status-info" />
              Controlled
            </span>
          </div>
        </div>
        <div
          className="mt-6 grid grid-cols-6 gap-2"
          role="group"
          aria-label="Quarterly premium chart"
        >
          {p.trends.map((t) => (
            <button
              key={t.periodId}
              onClick={() => setFilters({ ...filters, period: t.periodId })}
              aria-label={`${t.label}: reported ${formatIdr(t.sourcePremium)}, controlled ${formatIdr(t.controlledPremium)}, ${t.observedCycles} observations. Select quarter.`}
              title={`${formatIdr(t.controlledPremium)} · ${t.syntheticCycles} synthetic / ${t.importedCycles} imported cycles`}
              className={`group relative cursor-pointer rounded-md p-2 text-center hover:bg-secondary ${filters.period === t.periodId ? "bg-status-info-bg" : ""}`}
            >
              <div className="flex h-32 items-end justify-center gap-1 border-b border-border">
                <span
                  className="w-4 rounded-t-sm bg-slate-300 sm:w-6"
                  style={{ height: `${ratio(t.sourcePremium)}%` }}
                />
                <span
                  className="w-4 rounded-t-sm bg-status-info sm:w-6"
                  style={{ height: `${ratio(t.controlledPremium)}%` }}
                />
              </div>
              <p className="mt-3 text-[11px] font-medium">{t.label}</p>
              <p className="mt-1 text-[10px] text-muted-foreground">
                {t.observedCycles} cycles
              </p>
              <span className="pointer-events-none absolute right-0 bottom-full z-10 hidden w-48 rounded-md border border-border bg-card p-3 text-left text-[11px] shadow-sm group-hover:block group-focus-visible:block">
                Reported {formatIdr(t.sourcePremium)}
                <br />
                Controlled {formatIdr(t.controlledPremium)}
                <br />
                {t.syntheticCycles} synthetic · {t.importedCycles} imported
                cycles
              </span>
            </button>
          ))}
        </div>
        <p className="mt-4 text-[11px] text-muted-foreground">
          Hover or focus a quarter for exact IDR values. Click to filter the
          control center. Current controlled values evolve with audited actions.
        </p>
      </section>
      <section className="ops-panel col-span-12 p-5 xl:col-span-4">
        <div className="flex justify-between">
          <h2 className="text-sm font-semibold">Workload by priority</h2>
          <Link
            className="text-xs text-status-info"
            href={portfolioHref("/my-work")}
          >
            Open work ↗
          </Link>
        </div>
        <div className="mt-5 space-y-4">
          {priorities.map((v, i) => (
            <div key={v.label}>
              <div className="flex justify-between text-xs">
                <span>{v.label}</span>
                <strong>
                  {v.count}/{p.workQueue.length}
                </strong>
              </div>
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-secondary">
                <div
                  className={`h-full ${i === 0 ? "bg-status-danger" : i === 1 ? "bg-amber-600" : "bg-status-info"}`}
                  style={{
                    width: `${p.workQueue.length ? (v.count / p.workQueue.length) * 100 : 0}%`,
                  }}
                />
              </div>
            </div>
          ))}
        </div>
        <div className="mt-5 border-t border-border pt-4">
          <p className="text-xs font-semibold">Exception aging</p>
          {ages.map(([label, min, max]) => (
            <div
              key={label}
              className="mt-3 flex justify-between text-xs text-muted-foreground"
            >
              <span>{label}</span>
              <strong className="text-foreground">
                {
                  p.workQueue.filter(
                    (w) => w.ageDays >= min && w.ageDays <= max,
                  ).length
                }
                /{p.workQueue.length}
              </strong>
            </div>
          ))}
        </div>
      </section>
      <section className="ops-panel col-span-12 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-sm font-semibold">Open control categories</h2>
          <div className="flex flex-wrap gap-3">
            {categories.map((c) => (
              <Link
                key={c}
                href={portfolioHref("/my-work")}
                title="Inspect category in My Work"
                className="rounded-md bg-secondary px-3 py-2 text-xs"
              >
                <span className="text-muted-foreground">{c}</span>{" "}
                <strong className="ml-2 tabular-nums">
                  {p.workQueue.filter((w) => w.category === c).length}/
                  {p.workQueue.length}
                </strong>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
