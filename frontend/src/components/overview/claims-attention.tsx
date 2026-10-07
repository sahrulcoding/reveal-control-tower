import type { OverviewFixture } from "@/lib/demo/types";
import { formatIdr } from "@/lib/demo/overview-summary";
import { formatDisplayDate } from "@/lib/formatting/datetime";
import { OverviewSection, labelClass } from "./overview-section";

export function ClaimsAttention({ fixture }: { fixture: OverviewFixture }) {
  return (
    <OverviewSection
      id="claims-attention"
      number="05"
      title="Claims attention"
      aside="Enhanced review · human decision required"
    >
      {fixture.claimsAttention.map((claim) => (
        <div
          key={claim.claimId}
          className="grid grid-cols-12 border-y border-border border-l-2 border-l-status-warning bg-card"
        >
          <div className="col-span-12 p-5 md:p-6 lg:col-span-5">
            <p className={labelClass}>Claim · {claim.claimId}</p>
            <h3 className="mt-3 text-xl font-medium text-status-warning">
              Contestability review
            </h3>
            <p className="mt-2 text-sm leading-6">{claim.reason}.</p>
            <p className="mt-3 text-sm font-medium">
              Review flag — not a fraud or rejection decision.
            </p>
            <p className="mt-4 text-[26px] font-medium tabular-nums">
              {formatIdr(claim.claimedAmount.amount)}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Recognized reinsured claim · unchanged in the bridge
            </p>
          </div>
          <div className="col-span-12 border-t border-border p-5 md:p-6 lg:col-span-7 lg:border-t-0 lg:border-l">
            <dl className="grid gap-4 text-sm sm:grid-cols-2">
              {[
                ["Review status", claim.reviewStatus],
                ["Responsible role", claim.responsibleRole],
                ["Evidence availability", claim.evidenceStatus],
                ["Source reference", claim.sourceReference],
              ].map(([label, value]) => (
                <div key={label}>
                  <dt className={labelClass}>{label}</dt>
                  <dd className="mt-1.5 leading-6">{value}</dd>
                </div>
              ))}
            </dl>
            <details className="mt-5 border-t border-border pt-3">
              <summary className="w-fit cursor-pointer py-1 text-sm text-muted-foreground underline decoration-border-control underline-offset-4">
                See review context
              </summary>
              <dl className="mt-3 grid gap-3 text-sm sm:grid-cols-3">
                {[
                  ["Policy inception", claim.inceptionDate],
                  ["Claim event", claim.eventDate],
                  ["Reported", claim.reportedDate],
                ].map(([label, date]) => (
                  <div key={label}>
                    <dt className="text-xs text-muted-foreground">{label}</dt>
                    <dd className="mt-1 tabular-nums">
                      {formatDisplayDate(date)}
                    </dd>
                  </div>
                ))}
              </dl>
              <p className="mt-3 text-xs leading-5 text-muted-foreground">
                {claim.coverageNote} Required claim review also remains an unmet
                statement-release control. No adjudication or approval is
                available in this view.
              </p>
            </details>
          </div>
        </div>
      ))}
    </OverviewSection>
  );
}
