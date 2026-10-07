"use client";
import { DemoPage } from "@/components/demo/demo-page";
import { AccountReadiness } from "./account-readiness";
import { ProcessControl } from "./process-control";
import { ExceptionCommandCenter } from "./exception-command-center";
import { FinancialControl } from "./financial-control";
import { ClaimsAttention } from "./claims-attention";
import { DecisionEvidence } from "./decision-evidence";
import { RecentActivity } from "./recent-activity";
export function OverviewWorkspace() {
  return (
    <DemoPage
      title="Overview"
      description="One account. Clear blockers, financial consequences and evidence for your next decision."
    >
      {(snapshot) => (
        <div className="space-y-9 md:space-y-10">
          <AccountReadiness snapshot={snapshot} />
          <ProcessControl snapshot={snapshot} />
          <ExceptionCommandCenter snapshot={snapshot} />
          <FinancialControl snapshot={snapshot} />
          <ClaimsAttention snapshot={snapshot} />
          <DecisionEvidence snapshot={snapshot} />
          <RecentActivity snapshot={snapshot} />
        </div>
      )}
    </DemoPage>
  );
}
