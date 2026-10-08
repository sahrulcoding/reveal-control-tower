"use client";
import type { Snapshot } from "@/lib/demo/contracts";
import { formatIdr } from "@/lib/demo/format";
import { useDemo } from "./demo-provider";
import { OverviewSection } from "@/components/overview/overview-section";
import { FinancialControl } from "@/components/overview/financial-control";
import { ControlChecklist } from "./demo-panels";
export function ReconciliationModule({ snapshot }: { snapshot: Snapshot }) {
  const { openDrawer, portfolioHref } = useDemo();
  const f = snapshot.financial;
  const steps = [
    {
      title: "Original net statement",
      amount: f.draftStatement,
      id: "statement",
      note: "Premium − commission − claim",
    },
    {
      title: "Applied premium correction",
      amount: f.appliedPremiumEffect,
      id: "premium",
      note: "Controlled − reported premium",
    },
    {
      title: "Applied commission effect",
      amount: f.appliedCommissionEffect,
      id: "commission",
      note: "Original − controlled deduction",
    },
    {
      title: "Claims adjustment",
      amount: f.claimsAdjustment,
      id: "statement",
      note: "No claim adjustment engine",
    },
    {
      title: "Controlled net statement",
      amount: f.controlledStatement,
      id: "statement",
      note: f.reconciliationReviewed
        ? "Explanation reviewed"
        : "Review required",
    },
  ];
  return (
    <div className="space-y-7">
      <OverviewSection
        id="financial-bridge"
        number="01"
        title="Reconciliation bridge"
        aside="CALCULATED RESULT · applied changes"
      >
        <p className="mb-3 text-xs text-muted-foreground">
          Read left to right: original basis → applied adjustments → controlled
          amount. Inspect any component for its formula and source.
        </p>
        <div className="ops-panel grid md:grid-cols-5">
          {steps.map((step, i) => (
            <button
              key={step.title}
              onClick={() => openDrawer({ type: "calculation", id: step.id })}
              className={`cursor-pointer border-b border-border p-4 text-left hover:bg-secondary md:border-r md:border-b-0 md:last:border-r-0 ${i === 4 ? "bg-status-info-bg md:border-l-2 md:border-l-primary" : ""}`}
            >
              <p className="text-[11px] font-medium text-muted-foreground">
                {i + 1}. {step.title}
              </p>
              <p className="mt-4 text-lg font-semibold tabular-nums">
                {formatIdr(step.amount, i > 0 && i < 4)}
              </p>
              <p className="mt-2 text-[11px] leading-5 text-muted-foreground">
                {step.note}
              </p>
              <span className="mt-4 inline-block text-xs text-status-info">
                Inspect ↗
              </span>
            </button>
          ))}
        </div>
        <div className="mt-3 flex flex-wrap justify-between gap-2 rounded-md bg-secondary p-3 text-xs">
          <span>
            Remaining expected − controlled:{" "}
            <strong>{formatIdr(f.reconciliationDifference, true)}</strong>
          </span>
          <span>
            Category:{" "}
            {snapshot.blockingCount
              ? "Unresolved premium / commission dependency"
              : f.appliedAdjustment !== "0"
                ? "Premium correction with commission dependency"
                : "No adjustment"}
          </span>
          <span>
            Explanation: {f.reconciliationReviewed ? "Reviewed" : "Pending"}
          </span>
        </div>
      </OverviewSection>
      <FinancialControl snapshot={snapshot} number="02" />
      <OverviewSection
        id="statement-review"
        number="03"
        title="Statement release controls"
      >
        <div className="ops-panel p-5">
          <ControlChecklist summary={snapshot.release} kind="release" />
        </div>
        <a className="ops-link mt-3" href={portfolioHref("/statements")}>
          Open statement register ↗
        </a>
      </OverviewSection>
      <OverviewSection
        id="bank-allocation"
        number="04"
        title="Cash allocation controls"
      >
        <div className="ops-panel p-5">
          <ControlChecklist summary={snapshot.settlement} kind="settlement" />
        </div>
        <a className="ops-link mt-3" href={portfolioHref("/settlement")}>
          Open cash register ↗
        </a>
      </OverviewSection>
    </div>
  );
}
