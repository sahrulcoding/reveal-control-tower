import type { ScopeRef } from "@/lib/domain/scope";
import type { OverviewFixture } from "@/lib/demo/types";

const IDR = "IDR" as const;

const demoScope: ScopeRef = {
  accountId: "DEMO-ACCT-01",
  cedantId: "bahtera",
  cedantName: "Bahtera Life",
  treatyId: "demo-tl",
  treatyName: "Demo TL treaty",
  periodId: "2026-Q2",
  periodLabel: "Q2 2026",
  currency: IDR,
};

/**
 * One coherent DEMO DATA — synthetic account. Amounts and IDs are invented
 * demonstration values (spec O.4), not case calculations.
 */
export const overviewFixture: OverviewFixture = {
  provenance: {
    dataMode: "demo",
    label: "DEMO DATA — synthetic",
    runId: "demo-run-01",
    asOf: "2026-07-11T14:20:00+07:00",
    cutoffDate: "2026-06-30",
    demoClock: "2026-07-11T16:00:00+07:00",
    sourceCoverage: {
      available: 3,
      required: 4,
      summary: "3/4 required sources available",
    },
  },
  scope: demoScope,
  assessedAt: "2026-07-11T14:20:00+07:00",
  premiumRecords: [
    {
      recordId: "SYN-POL-001",
      sourcePremium: { amount: "100000", currency: IDR },
      expectedPremium: { amount: "120000", currency: IDR },
      sourceReference: "Demo premium bordereau · row 1 · standard_premium",
    },
    {
      recordId: "SYN-POL-002",
      sourcePremium: { amount: "200000", currency: IDR },
      expectedPremium: { amount: "200000", currency: IDR },
      sourceReference: "Demo premium bordereau · row 2 · standard_premium",
    },
    {
      recordId: "SYN-POL-003",
      sourcePremium: { amount: "300000", currency: IDR },
      expectedPremium: { amount: "300000", currency: IDR },
      sourceReference: "Demo premium bordereau · row 3 · standard_premium",
    },
  ],
  financialBasis: {
    sourceCommission: { amount: "75000", currency: IDR },
    expectedCommission: { amount: "77500", currency: IDR },
    recognizedClaim: { amount: "100000", currency: IDR },
    commissionBasisPoints: 1250,
    rule: {
      id: "DEMO-PREM-01",
      reinsuredAmount: { amount: "100000000", currency: IDR },
      ratePerMille: "1.2",
      periodFactor: "1.0",
      rationale:
        "Reinsured amount × demo rate per mille × full-period factor. Invented TL configuration for this synthetic account only; not an actual treaty rate.",
    },
  },
  evidenceNote:
    "Synthetic row references and demo rule basis are available. Original source files, exposure and mortality basis are not integrated.",
  releaseStatus: "blocked",
  releaseHeadline: "Statement release blocked",
  releaseReason: "1 blocking exception remains in this account",
  pipeline: [
    {
      dataset: "premium",
      uniqueIncludedRecords: 3,
      buckets: [
        { stage: "received", count: 0 },
        { stage: "standardized", count: 0 },
        { stage: "validated", count: 2 },
        { stage: "reconciled", count: 0 },
        { stage: "cleared", count: 0 },
        { stage: "on_hold", count: 1, holdOrigin: "validated" },
      ],
    },
    {
      dataset: "claims",
      uniqueIncludedRecords: 1,
      buckets: [
        { stage: "received", count: 0 },
        { stage: "standardized", count: 0 },
        { stage: "validated", count: 0 },
        { stage: "reconciled", count: 0 },
        { stage: "cleared", count: 0 },
        { stage: "on_hold", count: 1, holdOrigin: "standardized" },
      ],
    },
  ],
  exceptions: [
    {
      id: "DEMO-EX-01",
      accountId: "DEMO-ACCT-01",
      recordId: "SYN-POL-001",
      ruleId: "DEMO-PREM-01",
      sourceReference: "Demo premium bordereau · row 1 · standard_premium",
      summary: "Standard premium differs from demo governed calculation",
      severity: "blocking",
      workflowState: "open",
      affectedRecordCount: 1,
      financialBasis: { amount: "20000", currency: IDR },
      owner: "Unassigned",
      ageLabel: "1 day",
      nextAction: "Review monetary difference against demo rate basis",
      origin: "validation",
      releaseBlocking: true,
    },
  ],
  openIssueCount: 1,
  distinctRecordsAffected: 1,
  statementGates: [
    {
      id: "bordereau",
      label: "Final bordereau exists",
      complete: true,
      reason: "Demo draft statement present for this account",
    },
    {
      id: "rules",
      label: "Applicable rules evaluated",
      complete: true,
      reason: "Demo premium rule evaluated on three records",
    },
    {
      id: "blockers",
      label: "Blockers resolved",
      complete: false,
      reason: "DEMO-EX-01 remains open on SYN-POL-001",
    },
    {
      id: "recon",
      label: "Bordereau–RK explained",
      complete: false,
      reason: "Blocked until the open premium exception is resolved",
    },
    {
      id: "reviews",
      label: "Required reviews approved",
      complete: false,
      reason: "Claim SYN-CLM-001 still requires human review",
    },
    {
      id: "snapshot",
      label: "Snapshot signed off",
      complete: false,
      reason: "No approved output snapshot until gates pass",
    },
  ],
  settlementGates: [
    {
      id: "statement-released",
      label: "Statement released",
      complete: false,
      reason: "Release is blocked; settlement cannot close",
    },
    {
      id: "bank-received",
      label: "Bank records received",
      complete: false,
      reason: "Demo bank movement is dated after statement issue",
    },
    {
      id: "allocation",
      label: "Allocation approved",
      complete: false,
      reason: "No allocation until bank receipt exists",
    },
    {
      id: "unmatched",
      label: "Unmatched cash explained",
      complete: false,
      reason: "Not started",
    },
    {
      id: "settlement-reconciled",
      label: "Settlement reconciled",
      complete: false,
      reason: "Not started",
    },
  ],
  accounts: [
    {
      scope: demoScope,
      releaseStatus: "blocked",
      settlementStatus: "not_started",
      unresolvedVariance: { amount: "20000", currency: IDR },
      deadlineLabel: "Demo clock 11 Jul 2026",
      owner: "TA analyst (demo)",
    },
  ],
  claimsAttention: [
    {
      claimId: "SYN-CLM-001",
      reason: "Event falls within the demo contestability window",
      claimedAmount: { amount: "100000", currency: IDR },
      reviewStatus: "Awaiting human review",
      responsibleRole: "Claims reviewer (demo role)",
      evidenceStatus: "Demo dates available; supporting documents not imported",
      sourceReference: "Demo claims bordereau · row 1 · SYN-CLM-001",
      inceptionDate: "2025-07-01",
      eventDate: "2026-06-10",
      reportedDate: "2026-06-15",
      coverageNote:
        "Review flag only. Not a fraud finding and not an automatic reject.",
    },
  ],
  decisionEvidence: [
    {
      metric: "Premium (this account)",
      reported: "IDR 600,000",
      controlled: "Not released",
      differenceExplained:
        "IDR 20,000 blocking premium difference on SYN-POL-001",
      remainingUncertainty: "Controlled net not issued until blockers clear",
      availabilityReason: null,
    },
    {
      metric: "A/E",
      reported: "Not in this synthetic run",
      controlled:
        "Not calculated - exposure and mortality basis not integrated",
      differenceExplained: "—",
      remainingUncertainty: "Actuarial basis is outside this demo fixture",
      availabilityReason:
        "Not calculated - exposure and mortality basis not integrated",
    },
  ],
  recentActivity: [
    {
      id: "DEMO-EVT-01",
      at: "2026-07-11T09:15:00+07:00",
      actor: "system (demo)",
      summary: "Validation run demo-run-01 completed with 1 blocking exception",
    },
    {
      id: "DEMO-EVT-02",
      at: "2026-07-11T09:16:00+07:00",
      actor: "system (demo)",
      summary: "Claim SYN-CLM-001 flagged for contestability review",
    },
  ],
};

export const demoScopeOptions = {
  cedants: [{ id: demoScope.cedantId, label: demoScope.cedantName }],
  periods: [{ id: demoScope.periodId, label: demoScope.periodLabel }],
  treaties: [{ id: demoScope.treatyId, label: demoScope.treatyName }],
  currencies: [{ id: demoScope.currency, label: demoScope.currency }],
} as const;
