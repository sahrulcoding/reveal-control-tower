import type { Snapshot } from "@/lib/demo/contracts";
import { caseBaseline } from "@/lib/demo/baseline";
import { formatIdr } from "@/lib/demo/format";
import { OverviewSection, labelClass } from "./overview-section";
export function DecisionEvidence({ snapshot }: { snapshot: Snapshot }) {
  const baseline = caseBaseline.items.find(
    (item) => item.id === "reported-ae",
  )!;
  return (
    <OverviewSection
      id="decision-evidence"
      number="06"
      title="Decision evidence"
      aside="Know what the evidence supports"
    >
      <div className="grid grid-cols-12 border-y border-border">
        <aside
          aria-label="Case baseline reference"
          className="col-span-12 border-b border-border bg-secondary p-5 md:p-6 lg:col-span-4 lg:border-r lg:border-b-0"
        >
          <p className={labelClass}>
            {caseBaseline.label} · {baseline.source}
          </p>
          <p className="mt-4 text-sm font-medium">Reported A/E</p>
          <p className="mt-1 text-[32px] leading-10 font-medium tabular-nums">
            {baseline.reportedPercent}%
          </p>
          <p className="mt-3 text-sm leading-6 text-muted-foreground">
            {baseline.wording}. Historical case context; not an account-level
            demo result.
          </p>
        </aside>
        <div className="col-span-12 bg-card p-5 md:p-6 lg:col-span-8">
          <p className={labelClass}>{snapshot.provenance.label}</p>
          <div className="mt-4 grid gap-x-8 gap-y-5 sm:grid-cols-2">
            <div>
              <h3 className="text-sm font-medium">Controlled A/E</h3>
              <p className="mt-1 text-xl font-medium">
                {snapshot.controlledAe}
              </p>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                {snapshot.aeReason}
              </p>
            </div>
            <div>
              <h3 className="text-sm font-medium">Evidence sufficiency</h3>
              <p className="mt-1 text-xl font-medium text-status-warning">
                Synthetic references only
              </p>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                {snapshot.provenance.sourceSummary}. Availability is not a
                confidence score or proof that original files were imported.
              </p>
            </div>
          </div>
        </div>
      </div>
      <div className="mt-4 grid gap-4 border-y border-border py-4 md:grid-cols-4">
        {[
          ["Reported premium", formatIdr(snapshot.financial.sourcePremium)],
          [
            "Controlled working premium",
            formatIdr(snapshot.financial.controlledPremium),
          ],
          ["Expected premium", formatIdr(snapshot.financial.expectedPremium)],
          [
            "Remaining difference",
            formatIdr(snapshot.financial.remainingPremiumDifference, true),
          ],
        ].map(([label, value]) => (
          <div key={label}>
            <p className={labelClass}>{label}</p>
            <p className="mt-2 text-sm font-medium tabular-nums">{value}</p>
          </div>
        ))}
      </div>
      <p className="mt-3 text-sm leading-6 text-muted-foreground">
        {snapshot.evidenceNote}
      </p>
    </OverviewSection>
  );
}
