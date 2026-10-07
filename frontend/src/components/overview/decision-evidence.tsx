import type { OverviewFixture } from "@/lib/demo/types";
import { caseBaseline } from "@/lib/demo/baseline";
import { OverviewSection, labelClass } from "./overview-section";

export function DecisionEvidence({ fixture }: { fixture: OverviewFixture }) {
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
          <p className={labelClass}>{fixture.provenance.label}</p>
          <div className="mt-4 grid gap-x-8 gap-y-5 sm:grid-cols-2">
            <div>
              <h3 className="text-sm font-medium">Controlled A/E</h3>
              <p className="mt-1 text-xl font-medium">Not calculated</p>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                Exposure and mortality basis are not integrated in this demo.
              </p>
            </div>
            <div>
              <h3 className="text-sm font-medium">Evidence sufficiency</h3>
              <p className="mt-1 text-xl font-medium text-status-warning">
                Incomplete
              </p>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                {fixture.provenance.sourceCoverage.summary}. This is source
                coverage, not a confidence score.
              </p>
            </div>
          </div>
        </div>
      </div>
      <div className="mt-4 border-y border-border">
        {fixture.decisionEvidence.map((row) => (
          <div
            key={row.metric}
            className="grid gap-x-6 gap-y-3 border-b border-border py-4 last:border-b-0 md:grid-cols-4"
          >
            <div>
              <p className="text-sm font-medium">{row.metric}</p>
              <p className="mt-1 text-xs text-muted-foreground">
                Demo account only
              </p>
            </div>
            {[
              ["Reported", row.reported],
              ["Controlled", row.controlled],
              [
                "Explained / not available",
                row.availabilityReason ?? row.differenceExplained,
              ],
            ].map(([label, value]) => (
              <div key={label}>
                <p className={labelClass}>{label}</p>
                <p className="mt-1.5 text-sm leading-6 tabular-nums">{value}</p>
              </div>
            ))}
          </div>
        ))}
      </div>
      <details className="mt-3 text-sm">
        <summary className="w-fit cursor-pointer py-1 text-muted-foreground underline decoration-border-control underline-offset-4">
          Inspect demo source references
        </summary>
        <p className="mt-3 text-sm leading-6 text-muted-foreground">
          {fixture.evidenceNote}
        </p>
        <ul className="mt-3 space-y-2 text-xs leading-5">
          {fixture.premiumRecords.map((record) => (
            <li key={record.recordId}>
              <span className="font-mono">{record.recordId}</span> ·{" "}
              {record.sourceReference}
            </li>
          ))}
          {fixture.claimsAttention.map((claim) => (
            <li key={claim.claimId}>
              <span className="font-mono">{claim.claimId}</span> ·{" "}
              {claim.sourceReference}
            </li>
          ))}
        </ul>
        <p className="mt-3 text-xs leading-5 text-muted-foreground">
          These are locators within the typed synthetic fixture, not
          imported-file lineage or an executed audit trail.
        </p>
      </details>
    </OverviewSection>
  );
}
