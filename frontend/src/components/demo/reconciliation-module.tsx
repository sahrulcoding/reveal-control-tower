import type { Snapshot } from "@/lib/demo/contracts";
import { formatIdr } from "@/lib/demo/format";
import { OverviewSection } from "@/components/overview/overview-section";
import { FinancialControl } from "@/components/overview/financial-control";
import { ControlChecklist, Facts } from "./demo-panels";
export function ReconciliationModule({ snapshot }: { snapshot: Snapshot }) {
  const f = snapshot.financial;
  return (
    <div className="space-y-9">
      <FinancialControl snapshot={snapshot} number="01" />
      <OverviewSection
        id="statement-review"
        number="02"
        title="Statement release checklist"
      >
        <Facts
          rows={[
            [
              "Remaining expected-to-controlled difference",
              formatIdr(f.reconciliationDifference, true),
            ],
            [
              "Applied draft-to-controlled adjustment",
              formatIdr(f.appliedAdjustment, true),
            ],
            [
              "Reconciliation review",
              f.reconciliationReviewed ? "Recorded" : "Pending",
            ],
          ]}
        />
        <div className="mt-6">
          <ControlChecklist summary={snapshot.release} kind="release" />
        </div>
      </OverviewSection>
      <OverviewSection
        id="bank-allocation"
        number="03"
        title="Settlement / bank allocation"
      >
        <Facts
          rows={[
            ["Bank received", formatIdr(f.bankReceived)],
            [
              "Released statement basis",
              snapshot.release.status === "released"
                ? formatIdr(f.controlledStatement)
                : "Not released",
            ],
            ["Allocated", formatIdr(f.allocated)],
            ["Residual: received − allocated", formatIdr(f.residual)],
          ]}
        />
        <p className="my-4 text-sm leading-6 text-muted-foreground">
          Advance is an explicit scenario step to the bank receipt date. It
          changes the visible demo clock; the account cutoff stays unchanged.
        </p>
        <ControlChecklist summary={snapshot.settlement} kind="settlement" />
      </OverviewSection>
    </div>
  );
}
