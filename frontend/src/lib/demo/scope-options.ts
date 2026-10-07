import type { ScopeRef } from "@/lib/domain/scope";
/** Static navigation defaults, not operational data. Must match API Scope metadata. */
export const demoScope: ScopeRef = {
  accountId: "DEMO-ACCT-01",
  cedantId: "bahtera",
  cedantName: "Bahtera Life",
  treatyId: "demo-tl",
  treatyName: "Demo TL treaty",
  periodId: "2026-Q2",
  periodLabel: "Q2 2026",
  currency: "IDR",
};
export const demoScopeOptions = {
  cedants: [{ id: demoScope.cedantId, label: demoScope.cedantName }],
  periods: [{ id: demoScope.periodId, label: demoScope.periodLabel }],
  treaties: [{ id: demoScope.treatyId, label: demoScope.treatyName }],
  currencies: [{ id: demoScope.currency, label: demoScope.currency }],
} as const;
