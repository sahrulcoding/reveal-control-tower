"use client";
import { useDemo } from "@/components/demo/demo-provider";
import { DemoPage } from "@/components/demo/demo-page";
import { AccountReadiness } from "@/components/overview/account-readiness";
import { ProcessControl } from "@/components/overview/process-control";
import { ExceptionCommandCenter } from "@/components/overview/exception-command-center";
import { FinancialControl } from "@/components/overview/financial-control";
import { ClaimsAttention } from "@/components/overview/claims-attention";
import { DecisionEvidence } from "@/components/overview/decision-evidence";
import { RecentActivity } from "@/components/overview/recent-activity";
import { IntakeModule } from "@/components/demo/intake-module";
import { QualityModule } from "@/components/demo/quality-module";
import { ValidationModule } from "@/components/demo/validation-module";
import { ReconciliationModule } from "@/components/demo/reconciliation-module";
import { ClaimsModule } from "@/components/demo/claims-module";
import { AuditModule } from "@/components/demo/audit-module";
import type { WorkspaceView } from "@/lib/portfolio/filters";

const tabs: Array<[WorkspaceView, string]> = [
  ["overview", "Cycle overview"],
  ["intake", "Sources"],
  ["quality", "Data quality"],
  ["validation", "Validation"],
  ["reconciliation", "Reconciliation"],
  ["claims", "Claims"],
  ["audit", "Audit"],
];
const modules = {
  intake: IntakeModule,
  quality: QualityModule,
  validation: ValidationModule,
  reconciliation: ReconciliationModule,
  claims: ClaimsModule,
  audit: AuditModule,
};

export function AccountWorkspace() {
  const { catalog, activeAccount, view, setView, period } = useDemo();
  const cedant = catalog?.cedants.find((c) => c.id === activeAccount?.cedantId);
  const title = activeAccount
    ? `${cedant?.name ?? "Account"} · ${activeAccount.label}`
    : "Account workspace";
  const View = view === "overview" ? null : modules[view];
  return (
    <DemoPage
      title={title}
      description={`Quarterly accounting cycle · ${catalog?.periods.find((p) => p.id === period)?.label ?? period} · All amounts in IDR`}
    >
      {(snapshot) => (
        <div>
          <nav
            aria-label="Account workspace views"
            className="mb-7 flex flex-wrap gap-1 border-b border-border bg-card"
          >
            {tabs.map(([key, label]) => (
              <button
                key={key}
                onClick={() => setView(key)}
                aria-current={view === key ? "page" : undefined}
                className={`min-h-10 cursor-pointer border-b-2 px-3 py-2 text-[13px] font-medium hover:bg-secondary ${view === key ? "border-primary text-foreground" : "border-transparent text-muted-foreground"}`}
              >
                {label}
              </button>
            ))}
          </nav>
          {View ? (
            <View snapshot={snapshot} />
          ) : (
            <div className="space-y-8">
              <AccountReadiness snapshot={snapshot} />
              <ProcessControl snapshot={snapshot} />
              <ExceptionCommandCenter snapshot={snapshot} />
              <FinancialControl snapshot={snapshot} />
              <ClaimsAttention snapshot={snapshot} />
              <DecisionEvidence snapshot={snapshot} />
              <RecentActivity snapshot={snapshot} />
            </div>
          )}
        </div>
      )}
    </DemoPage>
  );
}
