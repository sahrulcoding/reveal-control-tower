"use client";

import { displayOperation } from "@/lib/portfolio/filters";

import { ArrowRight, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { StatusBadge } from "@/components/shared/status-badge";
import type {
  CalculationTrace,
  ControlSummary,
  Gate,
  Snapshot,
  ValidationResult,
} from "@/lib/demo/contracts";
import { formatIdr, stateLabel } from "@/lib/demo/format";
import { formatDisplayTimestamp } from "@/lib/formatting/datetime";
import { labelClass } from "@/components/overview/overview-section";
import { useDemo } from "./demo-provider";

export function Facts({ rows }: { rows: Array<[string, string]> }) {
  return (
    <dl className="divide-y divide-border border-y border-border text-sm">
      {rows.map(([label, value]) => (
        <div key={label} className="grid grid-cols-[1fr_1.5fr] gap-4 py-3">
          <dt className="text-muted-foreground">{label}</dt>
          <dd className="text-right leading-6 font-medium tabular-nums break-words">
            {value}
          </dd>
        </div>
      ))}
    </dl>
  );
}

export function GateStatus({ status }: { status: string }) {
  return (
    <StatusBadge
      tone={
        ["passed", "released", "reconciled", "ready_for_approval"].includes(
          status,
        )
          ? "success"
          : status === "blocked"
            ? "danger"
            : [
                  "attention",
                  "review_required",
                  "allocation_pending",
                  "awaiting_bank",
                ].includes(status)
              ? "warning"
              : "neutral"
      }
    >
      {stateLabel(status)}
    </StatusBadge>
  );
}

const actionLabels: Record<string, string> = {
  "/demo/reconciliation/review": "Reconcile statement",
  "/demo/sign-off": "Sign off",
  "/demo/scenario/advance-bank": "Advance to bank receipt",
  "/demo/reconciliation/allocate": "Allocate receipt",
};
function GateAction({ gate }: { gate: Gate }) {
  const { pending, perform, openDrawer, snapshot } = useDemo();
  if (!gate.action || gate.status === "passed") return null;
  if (gate.id === "premium-validation")
    return (
      <Button
        variant="outline"
        disabled={!!pending}
        onClick={() =>
          openDrawer({
            type: "exception",
            id:
              snapshot?.validation.find((v) => v.status === "blocked")?.id ??
              "DEMO-EX-01",
          })
        }
      >
        Inspect premium exception <ArrowRight aria-hidden />
      </Button>
    );
  if (gate.id === "claims-review")
    return (
      <Button
        variant="outline"
        disabled={!!pending}
        onClick={() => openDrawer({ type: "claim" })}
      >
        Inspect claim review <ArrowRight aria-hidden />
      </Button>
    );
  return (
    <Button
      variant="outline"
      disabled={!gate.eligible || !!pending}
      onClick={() =>
        void perform(
          gate.action!,
          `Reviewed ${gate.label.toLowerCase()} against the displayed demo evidence.`,
        )
      }
    >
      {actionLabels[gate.action] ?? "Record action"}
    </Button>
  );
}

export function ControlChecklist({
  summary,
  kind,
}: {
  summary: ControlSummary;
  kind: "release" | "settlement";
}) {
  const { pending, perform } = useDemo();
  return (
    <div>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm">
          <strong className="tabular-nums">
            {summary.satisfied}/{summary.required}
          </strong>{" "}
          controls passed
        </p>
        <GateStatus status={summary.status} />
      </div>
      <p className="mb-4 text-xs leading-5 text-muted-foreground">
        ASSUMPTION — explicit gate dependencies for this sandbox scenario.
      </p>
      <ol className="divide-y divide-border border-y border-border">
        {summary.gates.map((gate) => (
          <li key={gate.id} className="py-4">
            <div className="flex justify-between gap-4">
              <h3 className="text-sm font-semibold">
                {displayOperation(gate.label)}
              </h3>
              <GateStatus status={gate.status} />
            </div>
            <details className="mt-2 text-xs text-muted-foreground">
              <summary className="cursor-pointer py-1">
                Evidence & dependencies
              </summary>
              <p className="mt-2 leading-5">{gate.reason}</p>
              <p className="mt-2 leading-5">
                Evidence: {gate.evidence.join(" · ")}
              </p>
              <p className="mt-1 leading-5">
                Depends on: {gate.dependency.join(" · ") || "No preceding gate"}
              </p>
              <p className="mt-1">
                Assessed {formatDisplayTimestamp(gate.updatedAt)}
              </p>
            </details>
            <div className="mt-3">
              <GateAction gate={gate} />
            </div>
          </li>
        ))}
      </ol>
      {kind === "release" && (
        <div className="mt-5">
          <Button
            disabled={
              !!pending ||
              summary.satisfied !== summary.required ||
              summary.status === "released"
            }
            onClick={() =>
              void perform(
                "/demo/release",
                "All release controls passed; record statement release.",
              )
            }
            className="h-10 rounded-sm bg-foreground text-background hover:bg-foreground/85"
          >
            Release statement <ArrowRight aria-hidden />
          </Button>
          <p className="mt-2 text-xs leading-5 text-muted-foreground">
            {summary.recordedAt
              ? `Release recorded ${formatDisplayTimestamp(summary.recordedAt)}.`
              : "Release is available only after every control passes. This does not post a real statement."}
          </p>
        </div>
      )}
    </div>
  );
}

export function CalculationBasis({ trace }: { trace: CalculationTrace }) {
  return (
    <div className="space-y-5">
      <div>
        <p className={labelClass}>CALCULATED RESULT</p>
        <p className="mt-3 text-[30px] font-medium tabular-nums">
          {formatIdr(trace.result)}
        </p>
      </div>
      <Facts
        rows={[
          ["Original source value", formatIdr(trace.sourceValue)],
          ["Current controlled value", formatIdr(trace.controlledValue)],
          ["Expected value", formatIdr(trace.expectedValue)],
          ["Expected financial effect", formatIdr(trace.financialEffect, true)],
        ]}
      />
      <div>
        <h3 className={labelClass}>Formula</h3>
        <p className="mt-2 border-y border-border bg-secondary p-4 text-sm leading-6 tabular-nums">
          {trace.formula}
        </p>
      </div>
      <div>
        <h3 className={labelClass}>Rate / parameters</h3>
        <ul className="mt-2 space-y-2 text-sm leading-6">
          {trace.parameters.map((parameter) => (
            <li key={parameter}>{parameter}</li>
          ))}
        </ul>
      </div>
      <div>
        <h3 className={labelClass}>
          {displayOperation(trace.ruleSource.label)}
        </h3>
        <p className="mt-2 text-sm leading-6">{trace.ruleSource.reference}</p>
        <p className="mt-2 text-xs leading-5 text-muted-foreground">
          {trace.ruleSource.caveat}
        </p>
      </div>
      <div>
        <h3 className={labelClass}>Evidence</h3>
        <ul className="mt-2 space-y-2 text-sm leading-6">
          {trace.evidence.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export function ValidationQueue({ results }: { results: ValidationResult[] }) {
  const { openDrawer } = useDemo();
  return (
    <div className="border-y border-border bg-card">
      <Table>
        <TableHeader>
          <TableRow className="bg-secondary/60 hover:bg-secondary/60">
            {[
              "Record / rule",
              "Severity",
              "Difference",
              "Workflow",
              "Evidence",
            ].map((label) => (
              <TableHead key={label} className="px-4">
                {label}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {results.map((result) => (
            <TableRow key={result.id}>
              <TableCell className="min-w-64 px-4 py-4 whitespace-normal">
                <p className="font-mono text-xs">{result.recordId}</p>
                <p className="mt-1 text-sm font-medium">{result.ruleName}</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {result.ruleId} · {displayOperation(result.ruleSource.label)}
                </p>
              </TableCell>
              <TableCell className="px-4">
                {result.status === "blocked" ? (
                  <GateStatus status="blocked" />
                ) : (
                  <span className="text-xs text-muted-foreground">
                    Blocking rule · passed
                  </span>
                )}
              </TableCell>
              <TableCell className="px-4 tabular-nums">
                {formatIdr(result.difference, true)}
              </TableCell>
              <TableCell className="px-4">
                <span
                  className={
                    result.status === "blocked"
                      ? "text-status-warning"
                      : "text-status-success"
                  }
                >
                  {stateLabel(result.workflowState)}
                </span>
              </TableCell>
              <TableCell className="px-4">
                <Button
                  variant="ghost"
                  aria-label={`Inspect ${result.recordId}`}
                  onClick={() =>
                    openDrawer({ type: "exception", id: result.id })
                  }
                >
                  Inspect <ArrowRight aria-hidden />
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      {results.length === 0 && (
        <p className="p-5 text-sm text-muted-foreground">
          No rule results match this filter.
        </p>
      )}
    </div>
  );
}

export function ClaimReview({ snapshot }: { snapshot: Snapshot }) {
  const { pending, perform } = useDemo();
  const claim = snapshot.claim;
  return (
    <div className="space-y-5">
      <p className="border-l-2 border-status-warning bg-status-warning-bg px-4 py-3 text-sm leading-6">
        Review flag — not a fraud or rejection decision.
      </p>
      <Facts
        rows={[
          ["Claim", claim.id],
          ["Recognized amount", formatIdr(claim.amount)],
          ["Review status", claim.reviewStatus],
          ["Policy inception", claim.inceptionDate],
          ["Claim event", claim.eventDate],
          ["Reported", claim.reportedDate],
          ["24-month period ends", claim.contestabilityEnd],
        ]}
      />
      <div>
        <h3 className={labelClass}>
          {displayOperation(claim.ruleSource.label)}
        </h3>
        <p className="mt-2 text-sm leading-6">{claim.ruleSource.reference}</p>
        <p className="mt-2 text-xs leading-5 text-muted-foreground">
          {claim.ruleSource.caveat}
        </p>
      </div>
      <div>
        <h3 className={labelClass}>Evidence availability</h3>
        <ul className="mt-2 space-y-2 text-sm leading-6">
          {claim.evidence.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
        <p className="mt-3 text-xs leading-5 text-muted-foreground">
          {claim.sourceReference}
        </p>
      </div>
      <p className="text-sm leading-6 text-muted-foreground">
        {claim.adjudication}
      </p>
      {claim.reviewedAt ? (
        <p className="text-sm text-status-success">
          Reviewed by {claim.reviewedBy} ·{" "}
          {formatDisplayTimestamp(claim.reviewedAt)}
        </p>
      ) : (
        <>
          <Button
            disabled={!!pending || !claim.reviewRequired}
            onClick={() =>
              void perform(
                `/demo/claims/${claim.id}/review`,
                "Demo review of contestability flag and synthetic dates; missing source documents acknowledged, no claim adjudication.",
              )
            }
            className="h-10 rounded-sm bg-foreground text-background hover:bg-foreground/85"
          >
            Record review <Check aria-hidden />
          </Button>
          <p className="text-xs leading-5 text-muted-foreground">
            USER ACTION · SANDBOX — acknowledges the flag and evidence gap for
            this demo; it does not approve the claim.
          </p>
        </>
      )}
    </div>
  );
}

export function StageRecords({
  snapshot,
  id,
}: {
  snapshot: Snapshot;
  id: string;
}) {
  const stage = snapshot.pipeline[0].stages.find((stage) => stage.id === id);
  const records = snapshot.records.filter(
    (record) =>
      stage?.recordIds.includes(record.id) ||
      stage?.heldRecordIds.includes(record.id),
  );
  return (
    <div>
      <p className="mb-4 text-sm leading-6 text-muted-foreground">
        Current stock at {stage?.label}. Held records remain separately
        identified; these are not cumulative completion counts.
      </p>
      {records.length ? (
        <ul className="divide-y divide-border border-y border-border">
          {records.map((record) => (
            <li key={record.id} className="py-4">
              <p className="font-mono text-sm font-medium">{record.id}</p>
              <p className="mt-2 text-sm">
                {stateLabel(record.stage)}
                {record.holdOrigin
                  ? ` at ${stateLabel(record.holdOrigin)}`
                  : ""}
              </p>
              <p className="mt-1 text-sm tabular-nums">
                Controlled premium {formatIdr(record.controlledStandardPremium)}
              </p>
              <p className="mt-2 text-xs text-muted-foreground">
                {record.sourceReference}
              </p>
            </li>
          ))}
        </ul>
      ) : (
        <p className="border-y border-border py-5 text-sm">
          No records are currently at this stage.
        </p>
      )}
    </div>
  );
}
