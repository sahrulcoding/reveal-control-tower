"use client";
import { useState } from "react";
import Link from "next/link";
import { RefreshCw, ArrowUpRight, Search } from "lucide-react";
import { GuidedEntry } from "@/components/workflow/guided-entry";
import { useDemo } from "@/components/demo/demo-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PageHeading } from "@/components/shared/page-heading";
import {
  Table,
  TableHeader,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
} from "@/components/ui/table";
import { GateStatus } from "@/components/demo/demo-panels";
import { filterQuery } from "@/lib/portfolio/filters";
import { formatIdr } from "@/lib/demo/format";
import { filterWork, filterCycles } from "@/lib/operations/filters";
export function OperationsRegister({
  kind,
}: {
  kind: "work" | "statements" | "settlement";
}) {
  const {
    register,
    registerError,
    registerPending,
    refreshRegister,
    filters,
    accountHref,
    setFilters,
  } = useDemo();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [category, setCategory] = useState("all");
  const [sort, setSort] = useState(kind === "work" ? "priority" : "period");
  const work = filterWork(register?.workItems ?? [], {
    search,
    status,
    category,
    sort,
  });
  const cycles = filterCycles(
    register?.cycles ?? [],
    search,
    status,
    kind === "settlement" ? "settlement" : "statements",
    sort,
  );
  const statuses = [
    ...new Set(
      kind === "work"
        ? register?.workItems.map((w) => w.status)
        : register?.cycles.map((c) =>
            kind === "statements" ? c.releaseStatus : c.settlementStatus,
          ),
    ),
  ];
  const titles = {
    work: "My Work",
    statements: "Statements",
    settlement: "Cash & Settlement",
  };
  return (
    <div className="ops-page">
      <PageHeading
        title={titles[kind]}
        description={
          kind === "work"
            ? "Start with critical exceptions. Inspect the evidence, resolve the control, then return to this queue."
            : kind === "statements"
              ? "Quarterly statement register · controlled basis and release history."
              : "Receipt evidence, allocation and residual cash · all amounts in IDR."
        }
        actions={
          <Button
            variant="outline"
            disabled={registerPending}
            onClick={() => void refreshRegister()}
          >
            <RefreshCw aria-hidden /> Refresh
          </Button>
        }
      />
      {kind === "work" && (
        <div className="mt-5">
          <GuidedEntry />
        </div>
      )}
      {registerError && (
        <p
          role="alert"
          className="mt-4 rounded-md bg-status-warning-bg p-4 text-sm"
        >
          {registerError}{" "}
          <Button
            variant="outline"
            className="ml-3"
            onClick={() =>
              setFilters({
                cedant: "all",
                businessLine: "all",
                treaty: "all",
                period: "2026-Q2",
              })
            }
          >
            Reset scope
          </Button>
        </p>
      )}
      {register && (
        <>
          <div className="my-6 grid gap-3 sm:grid-cols-3">
            <div className="ops-summary">
              <p className="ops-label">
                {kind === "work" ? "Open work" : "Observed cycles"}
              </p>
              <strong>
                {kind === "work"
                  ? register.workItems.length
                  : register.observedCycles}
              </strong>
              <span>
                {register.periodScope} · {register.configuredAccounts}{" "}
                configured accounts
              </span>
            </div>
            <div className="ops-summary">
              <p className="ops-label">
                {kind === "settlement"
                  ? "Received amount"
                  : "Controlled statement basis"}
              </p>
              <strong>
                {formatIdr(
                  kind === "settlement"
                    ? register.financial.bankReceived
                    : register.financial.controlledStatement,
                )}
              </strong>
              <span>
                {kind === "settlement"
                  ? register.financial.bankEvidencedCycles
                  : register.financial.contributingCycles}
                /{register.observedCycles} contributing cycles
              </span>
            </div>
            <div className="ops-summary">
              <p className="ops-label">
                {kind === "work"
                  ? "Unresolved net difference"
                  : kind === "statements"
                    ? "Unreleased basis"
                    : "Unallocated residual"}
              </p>
              <strong>
                {formatIdr(
                  kind === "work"
                    ? register.financial.unresolvedDifference
                    : kind === "statements"
                      ? register.financial.unreleasedStatement
                      : register.financial.bankResidual,
                )}
              </strong>
              <span>CALCULATED RESULT · selected scope</span>
            </div>
          </div>
          <div className="ops-panel">
            <div className="flex flex-wrap items-end gap-3 border-b border-border p-4">
              <label className="grid flex-1 gap-1 text-xs font-medium">
                <span className="flex items-center gap-1">
                  <Search className="size-3" aria-hidden /> Search
                </span>
                <Input
                  aria-label={`${titles[kind]} search`}
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Cedant, account, record or quarter"
                />
              </label>
              <label className="grid gap-1 text-xs">
                Status
                <select
                  className="ops-select"
                  aria-label="Work status"
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                >
                  <option value="all">All statuses</option>
                  {statuses.map((s) => (
                    <option key={s} value={s}>
                      {s?.replaceAll("_", " ")}
                    </option>
                  ))}
                </select>
              </label>
              {kind === "work" && (
                <label className="grid gap-1 text-xs">
                  Category
                  <select
                    className="ops-select"
                    aria-label="Work category"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                  >
                    <option value="all">All categories</option>
                    {[
                      ...new Set(register.workItems.map((w) => w.category)),
                    ].map((c) => (
                      <option key={c}>{c}</option>
                    ))}
                  </select>
                </label>
              )}
              <label className="grid gap-1 text-xs">
                Sort
                <select
                  className="ops-select"
                  aria-label="Register sort"
                  value={sort}
                  onChange={(e) => setSort(e.target.value)}
                >
                  {(kind === "work"
                    ? [
                        ["priority", "Priority"],
                        ["due", "Due date"],
                        ["age", "Oldest observation"],
                        ["difference", "Financial difference"],
                      ]
                    : [
                        ["period", "Latest quarter"],
                        ["cedant", "Cedant"],
                        ["amount", "Controlled amount"],
                      ]
                  ).map(([v, l]) => (
                    <option key={v} value={v}>
                      {l}
                    </option>
                  ))}
                </select>
              </label>
              <span className="pb-2 text-xs text-muted-foreground">
                {kind === "work" ? work.length : cycles.length}/
                {kind === "work"
                  ? register.workItems.length
                  : register.observedCycles}{" "}
                shown
              </span>
            </div>
            {kind === "work" ? (
              <Table>
                <TableHeader>
                  <TableRow>
                    {[
                      "Priority / category",
                      "Account / quarter",
                      "Issue / status",
                      "Owner / due",
                      "Difference",
                      "Next action",
                    ].map((h) => (
                      <TableHead key={h}>{h}</TableHead>
                    ))}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {work.map((w) => (
                    <TableRow key={w.id}>
                      <TableCell>
                        <span
                          className={`font-semibold ${w.priority === "Critical" ? "text-status-danger" : w.priority === "High" ? "text-status-warning" : "text-status-info"}`}
                        >
                          {w.priority}
                        </span>
                        <p className="mt-1 text-xs text-muted-foreground">
                          {w.category}
                        </p>
                      </TableCell>
                      <TableCell>
                        <p className="font-medium">{w.cedantName}</p>
                        <p className="mt-1 text-xs text-muted-foreground">
                          {w.accountId} · {w.periodId}
                        </p>
                      </TableCell>
                      <TableCell className="max-w-80 whitespace-normal">
                        <p className="text-sm font-medium">{w.title}</p>
                        <p className="mt-1 font-mono text-[11px] text-muted-foreground">
                          {w.entity}
                        </p>
                        <div className="mt-2">
                          <GateStatus status={w.status} />
                        </div>
                      </TableCell>
                      <TableCell>
                        <p className="text-xs">{w.owner}</p>
                        <p
                          className="mt-1 text-xs text-muted-foreground"
                          title={w.dueBasis}
                        >
                          {w.dueDate ?? "No deadline"} ⓘ
                        </p>
                        <p
                          className="mt-1 text-[11px] text-muted-foreground"
                          title={w.ageBasis}
                        >
                          {w.ageDays} simulation days
                        </p>
                      </TableCell>
                      <TableCell className="tabular-nums">
                        {formatIdr(w.difference, true)}
                      </TableCell>
                      <TableCell>
                        <Link
                          className="ops-link"
                          href={`${accountHref(w.accountId, w.view, w.periodId)}&inspect=${encodeURIComponent(w.inspectionId ? `exception:${w.inspectionId}` : w.view === "claims" ? "claim" : w.category === "Cash allocation" ? "settlement" : "release")}`}
                        >
                          {w.nextAction}
                          <ArrowUpRight className="size-3" aria-hidden />
                        </Link>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    {(kind === "statements"
                      ? [
                          "Account / quarter",
                          "Draft → controlled",
                          "Status / controls",
                          "Review / revision",
                          "Inspect",
                        ]
                      : [
                          "Account / quarter",
                          "Released basis",
                          "Bank / received",
                          "Allocated / residual",
                          "Status",
                          "Inspect",
                        ]
                    ).map((h) => (
                      <TableHead key={h}>{h}</TableHead>
                    ))}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {cycles.map((c) => (
                    <TableRow key={c.cycleId}>
                      <TableCell>
                        <p className="font-medium">{c.cedantName}</p>
                        <p className="mt-1 text-xs text-muted-foreground">
                          {c.accountLabel} · {c.periodLabel}
                        </p>
                        <p className="mt-1 text-[10px] text-violet-800">
                          {c.classification}
                        </p>
                      </TableCell>
                      {kind === "statements" ? (
                        <>
                          <TableCell className="tabular-nums">
                            <p className="text-xs text-muted-foreground">
                              {formatIdr(c.draftStatement)}
                            </p>
                            <p className="mt-1 font-semibold">
                              {formatIdr(c.controlledStatement)}
                            </p>
                          </TableCell>
                          <TableCell>
                            <GateStatus status={c.releaseStatus} />
                            <p className="mt-2 text-xs">
                              {c.releasePassed}/{c.releaseRequired} gates ·{" "}
                              {c.blockingRecords} blockers
                            </p>
                          </TableCell>
                          <TableCell>
                            <p className="text-xs">
                              Reconciliation{" "}
                              {c.reconciliationReviewed
                                ? "reviewed"
                                : "pending"}
                            </p>
                            <p className="mt-1 text-xs">
                              Sign-off {c.signedOffAt ? "recorded" : "pending"}{" "}
                              · r{c.revision}
                            </p>
                          </TableCell>
                        </>
                      ) : (
                        <>
                          <TableCell className="tabular-nums">
                            {c.releaseStatus === "released"
                              ? formatIdr(c.controlledStatement)
                              : "Not released"}
                          </TableCell>
                          <TableCell>
                            <p className="text-xs">
                              {c.bankReceived === null
                                ? "Awaiting evidence"
                                : c.bankReference}
                            </p>
                            <p className="mt-1 tabular-nums">
                              {formatIdr(c.bankReceived)}
                            </p>
                            <p className="mt-1 text-xs text-muted-foreground">
                              {c.bankReceiptDate ?? "Receipt date unavailable"}
                            </p>
                          </TableCell>
                          <TableCell className="tabular-nums">
                            <p>{formatIdr(c.allocated)}</p>
                            <p className="mt-1 text-xs text-status-warning">
                              Residual {formatIdr(c.bankResidual)}
                            </p>
                          </TableCell>
                          <TableCell>
                            <GateStatus status={c.settlementStatus} />
                            <p className="mt-2 text-xs">
                              {c.settlementPassed}/{c.settlementRequired} gates
                            </p>
                          </TableCell>
                        </>
                      )}
                      <TableCell>
                        <Link
                          className="ops-link"
                          href={`/${kind}/${encodeURIComponent(c.accountId)}?${filterQuery({ ...filters, period: c.periodId })}`}
                        >
                          Inspect{" "}
                          <ArrowUpRight className="size-3" aria-hidden />
                        </Link>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
            {(kind === "work" ? work.length : cycles.length) === 0 && (
              <div className="p-8">
                <h2 className="font-semibold">
                  {register.observedCycles === 0
                    ? "No data in this scope"
                    : "No matching records"}
                </h2>
                <p className="mt-2 text-sm text-muted-foreground">
                  {register.observedCycles === 0
                    ? "Unsupported product inputs remain unavailable. No financial values have been inferred."
                    : "Adjust search or filters. Resolved controls leave the open work queue."}
                </p>
              </div>
            )}
          </div>
          <details className="mt-4 text-xs text-muted-foreground">
            <summary className="cursor-pointer py-2">
              Data and deadline basis
            </summary>
            <p className="mt-2 leading-6">
              {register.provenance} Due dates use CASE RULE D+45 statement /
              D+60 settlement, with calendar days as an ASSUMPTION. Age uses
              each cycle’s simulation clock, never today. Ownership is
              role-level; employee assignment is not implemented.
            </p>
          </details>
        </>
      )}
      {!register && !registerError && (
        <p role="status" className="mt-8">
          Loading operational register…
        </p>
      )}
    </div>
  );
}
