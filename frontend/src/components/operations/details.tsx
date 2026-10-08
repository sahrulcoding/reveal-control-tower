"use client";
import { BrandLogo } from "@/components/shared/brand-lockup";
import { useState } from "react";
import Link from "next/link";
import { Printer, ArrowLeft } from "lucide-react";
import { DemoPage } from "@/components/demo/demo-page";
import { useDemo } from "@/components/demo/demo-provider";
import {
  ControlChecklist,
  Facts,
  GateStatus,
} from "@/components/demo/demo-panels";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableHeader,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
} from "@/components/ui/table";
import { formatIdr } from "@/lib/demo/format";
import { formatDisplayTimestamp } from "@/lib/formatting/datetime";
import type { Snapshot } from "@/lib/demo/contracts";
export function StatementDetail() {
  return (
    <DemoPage
      title="Statement workspace"
      description="Controlled Term Life statement · all amounts in IDR"
    >
      {(snapshot) => <StatementBody snapshot={snapshot} />}
    </DemoPage>
  );
}
function StatementBody({ snapshot }: { snapshot: Snapshot }) {
  const { portfolioHref, openDrawer } = useDemo();
  const [version, setVersion] = useState("current");
  const frozen = snapshot.releasedVersions.find((v) => v.id === version);
  const f = frozen?.financial ?? snapshot.financial;
  const records = frozen?.records ?? snapshot.records;
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <GateStatus status={snapshot.release.status} />
          <span className="text-xs text-muted-foreground">
            {snapshot.releasedVersions.length} released versions · current r
            {snapshot.revision}
          </span>
        </div>
        <Link className="ops-link" href={portfolioHref("/statements")}>
          <ArrowLeft className="size-3" aria-hidden /> Statement register
        </Link>
        <label className="text-xs">
          Version{" "}
          <select
            aria-label="Statement version"
            className="ops-select ml-2"
            value={version}
            onChange={(e) => setVersion(e.target.value)}
          >
            <option value="current">
              Current controlled · r{snapshot.revision}
            </option>
            {snapshot.releasedVersions.map((v) => (
              <option key={v.id} value={v.id}>
                Released r{v.revision} · {v.runId}
              </option>
            ))}
          </select>
        </label>
        <Button variant="outline" onClick={() => window.print()}>
          <Printer aria-hidden /> Print preview
        </Button>
      </div>
      <article id="statement-preview" className="ops-panel overflow-hidden">
        <header className="flex flex-wrap items-start justify-between gap-4 border-b-2 border-primary p-6">
          <div>
            <BrandLogo compact />
            <p className="mt-2 text-sm font-semibold tracking-[.1em]">REVEAL</p>
            <p className="mt-1 text-xs text-muted-foreground">
              Technical Accounting Control Tower
            </p>
          </div>
          <div className="text-right">
            <p className="text-sm font-semibold">QUARTERLY ACCOUNT STATEMENT</p>
            <p className="mt-2 text-[11px] font-semibold text-violet-800">
              SANDBOX INTERNAL PREVIEW · NOT EXTERNALLY ISSUED
            </p>
          </div>
        </header>
        <div className="p-6">
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <p className="ops-label">Account</p>
              <h2 className="mt-1 text-xl font-semibold">
                {snapshot.scope.cedantName}
              </h2>
              <p className="mt-1 text-sm">{snapshot.scope.treatyName}</p>
              <p className="mt-2 font-mono text-[11px] text-muted-foreground">
                {snapshot.scope.cycleId}
              </p>
            </div>
            <div className="sm:text-right">
              <p className="ops-label">Period / basis</p>
              <p className="mt-1 font-semibold">
                {snapshot.scope.periodLabel} · IDR
              </p>
              <p className="mt-2 text-xs text-muted-foreground">
                Cutoff {snapshot.provenance.cutoffDate}
              </p>
              <p className="mt-1 text-xs">
                {frozen
                  ? `${frozen.id} · immutable released snapshot`
                  : `Current controlled r${snapshot.revision} · ${snapshot.release.status.replaceAll("_", " ")}`}
              </p>
            </div>
          </div>
          <Table className="mt-6">
            <TableHeader>
              <TableRow>
                <TableHead>Statement component</TableHead>
                <TableHead className="text-right">Original / draft</TableHead>
                <TableHead className="text-right">Controlled</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {[
                ["Premium income", f.sourcePremium, f.controlledPremium],
                [
                  "Reinsurance commission · 12.5%",
                  f.sourceCommission,
                  f.controlledCommission,
                ],
                ["Recognized claims", f.claim, f.claim],
                ["Net amount due", f.draftStatement, f.controlledStatement],
              ].map(([label, a, b], i) => (
                <TableRow
                  key={label}
                  className={i === 3 ? "bg-secondary font-semibold" : ""}
                >
                  <TableCell>{label}</TableCell>
                  <TableCell className="text-right tabular-nums">
                    {formatIdr(a)}
                  </TableCell>
                  <TableCell className="text-right tabular-nums">
                    {formatIdr(b)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <div className="mt-5 grid gap-4 md:grid-cols-2">
            <div>
              <p className="ops-label">Input provenance</p>
              <p className="mt-2 text-xs">
                {frozen?.sourceClassification ?? snapshot.premiumClassification}{" "}
                · premium
              </p>
              <p className="mt-1 text-xs">
                SYNTHETIC SANDBOX DATA · claims and bank context
              </p>
              <p className="mt-2 break-all font-mono text-[10px] text-muted-foreground">
                SHA-256 {frozen?.sourceHash ?? snapshot.sourceHash}
              </p>
            </div>
            <div>
              <p className="ops-label">Calculation provenance</p>
              <p className="mt-2 text-xs">
                CALCULATED RESULT · FastAPI Decimal / whole IDR
              </p>
              <p className="mt-1 text-xs">
                CASE RULE · TL commission 12.5% of standard risk premium; extra
                premium excluded.
              </p>
              <p className="mt-2 text-xs text-muted-foreground">
                Not a legally issued statement. No external issuance or
                production authorization.
              </p>
            </div>
          </div>
          <details className="mt-5 text-xs">
            <summary className="cursor-pointer py-2 font-medium">
              Premium records · {records.length} included
            </summary>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Policy</TableHead>
                  <TableHead>Source locator</TableHead>
                  <TableHead className="text-right">
                    Controlled premium
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {records.map((r) => (
                  <TableRow key={r.id}>
                    <TableCell>{r.id}</TableCell>
                    <TableCell>{r.sourceReference}</TableCell>
                    <TableCell className="text-right tabular-nums">
                      {formatIdr(r.controlledStandardPremium)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </details>
          {frozen && (
            <p className="mt-4 text-xs text-status-success">
              Release recorded {formatDisplayTimestamp(frozen.releasedAt)} ·
              revision {frozen.revision} · {frozen.runId}
            </p>
          )}
        </div>
      </article>
      <div className="grid gap-6 xl:grid-cols-2">
        <section className="ops-panel p-5">
          <h2 className="mb-4 text-sm font-semibold">Release controls</h2>
          <ControlChecklist summary={snapshot.release} kind="release" />
        </section>
        <section className="ops-panel p-5">
          <h2 className="text-sm font-semibold">Timeline & evidence</h2>
          <div className="mt-4 space-y-3">
            {snapshot.timelines.map((t) => (
              <div
                key={t.category}
                className="flex justify-between gap-3 border-b border-border pb-3 text-xs"
              >
                <div>
                  <strong>
                    {t.category} D+{t.daysAfterCutoff}
                  </strong>
                  <p className="mt-1 text-muted-foreground" title={t.reference}>
                    {t.ruleClassification} · calendar-day ASSUMPTION
                  </p>
                </div>
                <span className="tabular-nums">{t.dueDate}</span>
              </div>
            ))}
          </div>
          <p className="mt-3 text-xs text-muted-foreground">
            Contractual references, separate from the internal turnaround
            objective.
          </p>
          <div className="mt-5 space-y-3">
            {snapshot.audit
              .filter(
                (a) =>
                  a.action.includes("release") ||
                  a.action.includes("sign-off") ||
                  a.action.includes("review") ||
                  a.action.includes("Source"),
              )
              .map((a) => (
                <button
                  key={a.id}
                  className="block w-full cursor-pointer border-l-2 border-status-info pl-3 text-left text-xs"
                  onClick={() => openDrawer({ type: "audit", id: a.id })}
                >
                  <strong>
                    {a.action
                      .replace(/^Demo /, "")
                      .replaceAll("demo ", "sandbox ")}
                  </strong>
                  <p className="mt-1 text-muted-foreground">
                    {formatDisplayTimestamp(a.timestamp)} ·{" "}
                    {a.actor.replace(" — Demo", " · Sandbox")}
                  </p>
                </button>
              ))}
          </div>
          <Button
            variant="link"
            className="mt-4 px-0"
            onClick={() => openDrawer({ type: "calculation", id: "statement" })}
          >
            Inspect calculation basis
          </Button>
        </section>
      </div>
    </div>
  );
}
export function SettlementDetail() {
  const { portfolioHref } = useDemo();
  return (
    <DemoPage
      title="Cash & Settlement workspace"
      description="Synthetic bank evidence · explicit receipt and guarded allocation"
    >
      {(s) => (
        <div className="space-y-6">
          <Link className="ops-link" href={portfolioHref("/settlement")}>
            <ArrowLeft className="size-3" aria-hidden /> Cash register
          </Link>
          <div className="grid gap-6 xl:grid-cols-[1.1fr_1fr]">
            <section className="ops-panel p-5">
              <div className="mb-5 flex items-center justify-between gap-3">
                <h2 className="text-sm font-semibold">Receipt investigation</h2>
                <GateStatus status={s.settlement.status} />
              </div>
              <Facts
                rows={[
                  [
                    "Released statement",
                    s.release.status === "released"
                      ? formatIdr(s.financial.controlledStatement)
                      : "Not released",
                  ],
                  [
                    "Version",
                    s.releasedVersions.find(
                      (v) => v.runId === s.provenance.runId,
                    )?.id ?? "Not released",
                  ],
                  [
                    "Bank reference",
                    s.financial.bankReceived === null
                      ? "Evidence not available"
                      : s.bankReference,
                  ],
                  ["Receipt date", s.bankReceiptDate ?? "Not available"],
                  ["Received amount", formatIdr(s.financial.bankReceived)],
                  ["Allocated amount", formatIdr(s.financial.allocated)],
                  ["Unallocated residual", formatIdr(s.financial.residual)],
                  [
                    "Bank − released statement",
                    formatIdr(s.financial.bankStatementDifference, true),
                  ],
                ]}
              />
              <p className="mt-4 text-xs leading-6 text-muted-foreground">
                Bank movements are separate synthetic evidence. A receipt
                remains unavailable until explicitly advanced in the scenario. A
                nonzero residual remains unresolved; it is never labelled
                reconciled.
              </p>
            </section>
            <section className="ops-panel p-5">
              <h2 className="mb-4 text-sm font-semibold">
                Allocation controls
              </h2>
              <ControlChecklist summary={s.settlement} kind="settlement" />
            </section>
          </div>
          <details className="ops-panel p-5 text-xs">
            <summary className="cursor-pointer font-semibold">
              Evidence & audit history
            </summary>
            <p className="mt-3">
              SYNTHETIC SANDBOX DATA · {s.bankReference} · simulation{" "}
              {s.provenance.demoClock}
            </p>
            {s.audit
              .filter(
                (a) =>
                  a.action.includes("bank") ||
                  a.action.includes("allocat") ||
                  a.action.includes("release"),
              )
              .map((a) => (
                <p key={a.id} className="mt-3">
                  {a.action} · {formatDisplayTimestamp(a.timestamp)} ·{" "}
                  {a.reason}
                </p>
              ))}
          </details>
        </div>
      )}
    </DemoPage>
  );
}
