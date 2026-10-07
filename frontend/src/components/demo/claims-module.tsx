import type { Snapshot } from "@/lib/demo/contracts";
import { OverviewSection } from "@/components/overview/overview-section";
import { ClaimReview } from "./demo-panels";
export function ClaimsModule({ snapshot }: { snapshot: Snapshot }) {
  return (
    <OverviewSection
      id="claim-review-workspace"
      number="01"
      title="Claim review workspace"
      aside={snapshot.claim.id}
    >
      <div className="max-w-4xl border-y border-border bg-card p-5 md:p-6">
        <ClaimReview snapshot={snapshot} />
      </div>
    </OverviewSection>
  );
}
