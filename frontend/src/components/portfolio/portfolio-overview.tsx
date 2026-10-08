"use client";
import { GuidedEntry } from "@/components/workflow/guided-entry";
import Link from "next/link";
import { PortfolioAnalytics } from "./portfolio-analytics";
import {
  ArrowUpRight,
  Database,
  CircleAlert,
  ShieldCheck,
  Wallet,
} from "lucide-react";
import type { Portfolio, StatusCount } from "@/lib/portfolio/contracts";
import { formatIdr } from "@/lib/demo/format";
import { useDemo } from "@/components/demo/demo-provider";
import { GateStatus } from "@/components/demo/demo-panels";
import {
  OverviewSection,
  labelClass,
} from "@/components/overview/overview-section";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { PortfolioPage } from "./portfolio-page";

const statusColors: Record<string, string> = {
  blocked: "bg-status-danger",
  review_required: "bg-amber-600",
  ready_for_approval: "bg-blue-700",
  released: "bg-emerald-700",
  not_started: "bg-slate-400",
  awaiting_bank: "bg-amber-600",
  allocation_pending: "bg-violet-600",
  reconciled: "bg-emerald-700",
};
export function StatusRail({
  entries,
  title,
}: {
  entries: StatusCount[];
  title: string;
}) {
  const denominator = entries[0]?.denominator ?? 0;
  return (
    <div>
      <div className="mb-3 flex justify-between gap-2">
        <h3 className="text-[13px] font-semibold">{title}</h3>
        <span className="text-xs text-muted-foreground">
          {denominator} observed cycles
        </span>
      </div>
      <div
        className="flex h-2.5 overflow-hidden bg-secondary"
        role="img"
        aria-label={`${title}: ${entries.map((e) => `${e.label} ${e.count}/${e.denominator}`).join(", ")}`}
      >
        {entries
          .filter((e) => e.count > 0)
          .map((e) => (
            <span
              key={e.id}
              className={statusColors[e.id] ?? "bg-slate-400"}
              style={{ width: `${(e.count / denominator) * 100}%` }}
            />
          ))}
      </div>
      <ul className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-xs">
        {entries.map((e) => (
          <li key={e.id} className="flex items-center justify-between gap-2">
            <span className="flex items-center gap-2 text-muted-foreground">
              <i
                className={`size-1.5 shrink-0 rounded-full ${statusColors[e.id]}`}
                aria-hidden
              />
              {e.label}
            </span>
            <strong className="font-medium tabular-nums">
              {e.count}/{e.denominator}
            </strong>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function CoveragePanel({
  portfolio,
  number = "05",
}: {
  portfolio: Portfolio;
  number?: string;
}) {
  const { filters, setFilters } = useDemo();
  return (
    <OverviewSection
      id="period-coverage"
      number={number}
      title="Reporting coverage"
      aside="Registered observations · not a historical trend"
    >
      <div className="grid grid-cols-2 divide-x divide-border border-y border-border bg-card sm:grid-cols-3 xl:grid-cols-6">
        {portfolio.periodCoverage.map((period) => (
          <button
            key={period.periodId}
            onClick={() => setFilters({ ...filters, period: period.periodId })}
            aria-label={`View ${period.label}`}
            aria-pressed={period.selected}
            className={`min-h-28 cursor-pointer border-b border-border p-4 text-left hover:bg-secondary ${period.selected ? "border-t-2 border-t-primary bg-surface-selected/40" : "border-t-2 border-t-transparent"}`}
          >
            <span className="text-xs font-semibold">{period.label}</span>
            <p className="mt-3 text-lg font-medium tabular-nums">
              {period.observedCycles}/{period.configuredAccounts}
            </p>
            <p className="mt-1 text-[11px] text-muted-foreground">
              {period.syntheticCycles
                ? `${period.syntheticCycles} synthetic · ${period.importedCycles} imported`
                : "Data not available"}
            </p>
          </button>
        ))}
      </div>
      <p className="mt-2 text-xs leading-5 text-muted-foreground">
        Denominator: configured sandbox accounts in this scope. The actual case
        statement population is unknown.
      </p>
    </OverviewSection>
  );
}

export function NoData({ portfolio }: { portfolio: Portfolio }) {
  const { filters, setFilters, portfolioHref } = useDemo();
  return (
    <div className="border-y border-border bg-card p-6 md:p-8">
      <Database className="size-6 text-slate-500" aria-hidden />
      <p className={`${labelClass} mt-5 text-slate-600`}>DATA NOT AVAILABLE</p>
      <h2 className="mt-2 text-2xl font-medium tracking-tight">
        No data for this reporting scope
      </h2>
      <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">
        {portfolio.period.label} has {portfolio.coverage.observedCycles}/
        {portfolio.coverage.configuredAccounts} configured account cycles
        available. Original operational sources have not been imported.
      </p>
      <div className="mt-5 flex flex-wrap gap-3">
        <Button
          variant="outline"
          onClick={() =>
            setFilters({
              ...filters,
              businessLine: "term-life",
              treaty: "all",
              period: "2026-Q2",
            })
          }
        >
          View available sandbox cycles
        </Button>
        <Button
          variant="ghost"
          render={<Link href={portfolioHref("/sources")} />}
        >
          Inspect source gaps <ArrowUpRight aria-hidden />
        </Button>
      </div>
    </div>
  );
}

function OverviewBody({ portfolio: p }: { portfolio: Portfolio }) {
  const { accountHref, portfolioHref } = useDemo();
  const blocked = p.releaseStatuses.find((s) => s.id === "blocked")!;
  const f = p.financial;
  return (
    <div className="space-y-7">
      <GuidedEntry />
      <div className="flex flex-wrap items-center justify-between gap-3 border-y border-border py-3 text-xs">
        <div className="flex flex-wrap gap-x-5 gap-y-2">
          <strong>{p.period.label}</strong>
          <span className="tabular-nums">
            {p.coverage.observedCycles}/{p.coverage.configuredAccounts}{" "}
            configured cycles available
          </span>
          <span className="text-muted-foreground">
            {p.coverage.importedCycles} imported · {p.coverage.syntheticCycles}{" "}
            synthetic
          </span>
        </div>
        <details className="group max-w-full">
          <summary className="cursor-pointer text-muted-foreground underline decoration-border-control underline-offset-4">
            Basis & scope
          </summary>
          <div className="mt-2 max-w-2xl text-xs leading-5 text-muted-foreground">
            {p.provenance} Six reporting quarters contain versioned TL
            observations; other products require verified product/rate inputs.
            No product totals or trends are inferred from the case dimensions.
          </div>
        </details>
      </div>
      {p.cycles.length === 0 ? (
        <>
          <NoData portfolio={p} />
          <CoveragePanel portfolio={p} number="01" />
        </>
      ) : (
        <>
          <div className="grid grid-cols-1 border-b border-border bg-card sm:grid-cols-2 xl:grid-cols-4">
            {[
              {
                label: "Blocked cycles",
                value: `${blocked.count}/${blocked.denominator}`,
                note: `${p.blockingRecords}/${p.includedPremiumRecords} premium records blocking`,
                Icon: CircleAlert,
                color: "text-status-danger",
              },
              {
                label: "Claim reviews",
                value: `${p.claimReviewsPending}/${p.includedClaimRecords}`,
                note: "Pending / included claim records",
                Icon: ShieldCheck,
                color: "text-amber-700",
              },
              {
                label: "Unreleased statement",
                value: formatIdr(f.unreleasedStatement),
                note: `${f.unreleasedCycles}/${f.contributingCycles} observed cycles · controlled basis`,
                Icon: Wallet,
                color: "text-foreground",
              },
              {
                label: "Bank evidence",
                value: `${f.bankEvidencedCycles}/${f.contributingCycles}`,
                note:
                  f.bankReceived === null
                    ? "Bank amount unavailable"
                    : `${formatIdr(f.bankReceived)} · evidenced cycles only`,
                Icon: Database,
                color: "text-slate-700",
              },
            ].map(({ label, value, note, Icon, color }) => (
              <div
                key={label}
                className="border-t-2 border-t-border p-5 first:border-t-primary xl:border-r xl:last:border-r-0"
              >
                <div className="flex justify-between gap-2">
                  <p className={labelClass}>{label}</p>
                  <Icon className={`size-4 ${color}`} aria-hidden />
                </div>
                <p
                  className={`mt-4 text-[28px] leading-8 font-semibold tracking-tight tabular-nums ${color}`}
                >
                  {value}
                </p>
                <p className="mt-3 text-xs leading-5 text-muted-foreground">
                  {note}
                </p>
              </div>
            ))}
          </div>
          <PortfolioAnalytics portfolio={p} />
          <div className="grid grid-cols-12 gap-6">
            <div className="col-span-12 xl:col-span-4">
              <OverviewSection
                id="portfolio-status"
                number="01"
                title="Control posture"
                aside="Cycles"
              >
                <div className="ops-panel space-y-6 p-5">
                  <StatusRail
                    entries={p.releaseStatuses}
                    title="Statement release"
                  />
                  <div className="border-t border-border pt-5">
                    <StatusRail
                      entries={p.settlementStatuses}
                      title="Cash & settlement"
                    />
                  </div>
                  <div className="border-t border-border pt-4">
                    <div className="flex justify-between text-xs">
                      <span className="text-muted-foreground">
                        Premium validation
                      </span>
                      <strong className="tabular-nums">
                        {p.validationPassed}/{p.validationEvaluated} rules
                        passed
                      </strong>
                    </div>
                    <div className="mt-2 h-1.5 bg-slate-100">
                      <div
                        className="h-full bg-blue-700"
                        style={{
                          width: `${p.validationEvaluated ? (p.validationPassed / p.validationEvaluated) * 100 : 0}%`,
                        }}
                      />
                    </div>
                  </div>
                </div>
              </OverviewSection>
            </div>
            <div className="col-span-12 xl:col-span-8">
              <OverviewSection
                id="critical-work"
                number="02"
                title="Critical work queue"
                aside={`${p.workQueue.length} active items`}
              >
                <div className="ops-panel">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-secondary/60">
                        <TableHead className="px-4">Account / record</TableHead>
                        <TableHead>Control</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="text-right">
                          Difference · IDR
                        </TableHead>
                        <TableHead className="px-4 text-right">
                          Action
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {p.workQueue.map((item) => (
                        <TableRow key={item.id}>
                          <TableCell className="px-4 py-3">
                            <p className="font-medium">{item.cedantName}</p>
                            <p className="mt-1 font-mono text-[11px] text-muted-foreground">
                              {item.entity}
                            </p>
                          </TableCell>
                          <TableCell className="max-w-52 whitespace-normal">
                            <p>{item.title}</p>
                            <p className="mt-1 text-[11px] text-muted-foreground">
                              {item.periodId} · TL sandbox
                            </p>
                          </TableCell>
                          <TableCell>
                            <GateStatus status={item.status} />
                          </TableCell>
                          <TableCell className="text-right tabular-nums">
                            {item.difference === null
                              ? "—"
                              : formatIdr(item.difference, true)}
                          </TableCell>
                          <TableCell className="px-3 text-right">
                            <Button
                              variant="ghost"
                              size="sm"
                              render={
                                <Link
                                  href={accountHref(
                                    item.accountId,
                                    item.view,
                                    item.periodId,
                                  )}
                                />
                              }
                              aria-label={`Review ${item.title} for ${item.cedantName}`}
                            >
                              Review <ArrowUpRight aria-hidden />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                  {!p.workQueue.length && (
                    <p className="p-5 text-sm text-status-success">
                      No pending control work in this scope.
                    </p>
                  )}
                </div>
              </OverviewSection>
            </div>
          </div>
          <OverviewSection
            id="portfolio-processing"
            number="03"
            title="Processing status"
            aside={`${p.includedPremiumRecords} included premium records · current stock`}
          >
            <ol className="grid grid-cols-2 border-y border-border bg-card sm:grid-cols-5">
              {p.processing.map((stage, index) => (
                <li
                  key={stage.id}
                  className={`border-r border-b border-border p-4 last:border-r-0 ${stage.heldCount ? "bg-status-danger-bg/60" : ""}`}
                >
                  <p
                    className={`${labelClass} ${stage.heldCount ? "text-status-danger" : "text-slate-600"}`}
                  >
                    {String(index + 1).padStart(2, "0")} · {stage.label}
                  </p>
                  <p className="mt-3 text-2xl font-medium tabular-nums">
                    {stage.count}
                    <span className="ml-1 text-xs text-muted-foreground">
                      /{p.includedPremiumRecords}
                    </span>
                  </p>
                  <p className="mt-2 text-xs text-muted-foreground">
                    {stage.heldCount ? (
                      <strong className="font-medium text-status-danger">
                        + {stage.heldCount} on hold
                      </strong>
                    ) : (
                      "Current stage stock"
                    )}
                  </p>
                </li>
              ))}
            </ol>
            <div className="mt-2 flex flex-wrap justify-between gap-2 text-xs text-muted-foreground">
              <span>
                Mutually exclusive positions; held records retain their stage.
                Claims use separate review controls.
              </span>
              <Link
                className="text-foreground underline underline-offset-4"
                href={portfolioHref("/accounts")}
              >
                Inspect accounts →
              </Link>
            </div>
          </OverviewSection>
          <div className="grid grid-cols-12 gap-6">
            <div className="col-span-12 xl:col-span-7">
              <OverviewSection
                id="cedant-comparison"
                number="04"
                title="Cedant comparison"
                aside={`${p.period.label} · synthetic observations`}
              >
                <div className="ops-panel">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-secondary/60">
                        <TableHead className="px-4">Cedant</TableHead>
                        <TableHead>Coverage</TableHead>
                        <TableHead>Release</TableHead>
                        <TableHead className="text-right">
                          Controlled · IDR
                        </TableHead>
                        <TableHead className="px-4 text-right">
                          Expected · IDR
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {p.comparisons.map((row) => (
                        <TableRow key={row.id}>
                          <TableCell className="px-4 py-4 font-medium">
                            {row.label}
                          </TableCell>
                          <TableCell className="tabular-nums">
                            {row.observedCycles}/{row.configuredAccounts}
                          </TableCell>
                          <TableCell>
                            <p className="text-xs text-status-danger">
                              {row.blockedCycles}/{row.observedCycles} blocked
                            </p>
                            <p className="mt-1 text-xs text-status-success">
                              {row.releasedCycles}/{row.observedCycles} released
                            </p>
                          </TableCell>
                          <TableCell className="text-right tabular-nums">
                            {formatIdr(row.controlledStatement)}
                          </TableCell>
                          <TableCell className="px-4 text-right tabular-nums">
                            {formatIdr(row.expectedStatement)}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
                <p className="mt-2 text-xs leading-5 text-muted-foreground">
                  Identical starting values intentionally reuse the same
                  fixture. These are not actual cedant financial results.
                </p>
              </OverviewSection>
            </div>
            <div className="col-span-12 xl:col-span-5">
              <section aria-labelledby="financial-exposure-title">
                <div className="mb-4 flex items-center gap-3">
                  <h2 id="financial-exposure-title" className={labelClass}>
                    Financial exposure
                  </h2>
                  <span className="h-px flex-1 bg-border" aria-hidden />
                  <span className="text-[11px] text-muted-foreground">
                    {f.contributingCycles} cycles · IDR
                  </span>
                </div>
                <dl className="divide-y divide-border border-y border-border bg-card px-5">
                  {[
                    ["Original draft", f.draftStatement],
                    ["Current controlled", f.controlledStatement],
                    ["Expected statement", f.expectedStatement],
                    ["Unresolved difference", f.unresolvedDifference],
                    ["Expected net adjustment", f.expectedNetAdjustment],
                    ["Unallocated bank residual", f.bankResidual],
                  ].map(([label, amount]) => (
                    <div
                      key={label}
                      className="flex flex-wrap justify-between gap-2 py-3 text-[13px]"
                    >
                      <dt className="text-muted-foreground">{label}</dt>
                      <dd
                        className={`font-medium tabular-nums ${label === "Unresolved difference" ? "text-amber-800" : ""}`}
                      >
                        {formatIdr(amount)}
                      </dd>
                    </div>
                  ))}
                </dl>
                <details className="mt-2 text-xs text-muted-foreground">
                  <summary className="cursor-pointer underline decoration-border-control underline-offset-4">
                    Calculation & coverage basis
                  </summary>
                  <p className="mt-2 leading-5">
                    CALCULATED RESULT · {f.evidence} Bank evidence:{" "}
                    {f.bankEvidencedCycles}/{f.contributingCycles} cycles.
                    Expected adjustment is a target comparison, not received
                    cash. Inspect an account for formulas.
                  </p>
                </details>
              </section>
            </div>
          </div>
          <CoveragePanel portfolio={p} />
        </>
      )}
    </div>
  );
}

export function PortfolioOverview() {
  return (
    <PortfolioPage
      title="Technical Accounting Control Center"
      description="Quarterly control posture, financial exposure and the work that needs attention."
    >
      {(portfolio) => <OverviewBody portfolio={portfolio} />}
    </PortfolioPage>
  );
}
