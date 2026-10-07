import type { Money } from "@/lib/domain/money";
import type { ScopeRef } from "@/lib/domain/scope";
import type {
  DataMode,
  DatasetKind,
  ExceptionSeverity,
  ExceptionWorkflowState,
  PipelineStage,
  ReleaseStatus,
  SettlementStatus,
} from "@/lib/domain/status";

export type DemoProvenance = {
  dataMode: Extract<DataMode, "demo">;
  label: "DEMO DATA — synthetic";
  runId: string;
  asOf: string;
  cutoffDate: string;
  demoClock: string;
  sourceCoverage: {
    available: number;
    required: number;
    summary: string;
  };
};

export type PipelineBucket = {
  stage: PipelineStage;
  count: number;
  holdOrigin?: Exclude<PipelineStage, "on_hold">;
};

export type PipelineStock = {
  dataset: DatasetKind;
  buckets: PipelineBucket[];
  uniqueIncludedRecords: number;
};

export type DemoException = {
  id: string;
  accountId: string;
  recordId: string;
  ruleId: string;
  sourceReference: string;
  summary: string;
  severity: ExceptionSeverity;
  workflowState: ExceptionWorkflowState;
  affectedRecordCount: number;
  financialBasis: Money | null;
  owner: string | null;
  ageLabel: string;
  nextAction: string;
  origin: "validation" | "reconciliation" | "claims";
  releaseBlocking: boolean;
};

export type ControlGate = {
  id: string;
  label: string;
  complete: boolean;
  reason: string;
};

export type DemoAccountRow = {
  scope: ScopeRef;
  releaseStatus: ReleaseStatus;
  settlementStatus: SettlementStatus;
  unresolvedVariance: Money | null;
  deadlineLabel: string;
  owner: string;
};

export type DemoClaimAttention = {
  claimId: string;
  reason: string;
  claimedAmount: Money;
  coverageNote: string;
  reviewStatus: string;
  responsibleRole: string;
  evidenceStatus: string;
  sourceReference: string;
  inceptionDate: string;
  eventDate: string;
  reportedDate: string;
};

export type DecisionEvidenceRow = {
  metric: string;
  reported: string;
  controlled: string;
  differenceExplained: string;
  remainingUncertainty: string;
  availabilityReason: string | null;
};

export type DemoActivityEvent = {
  id: string;
  at: string;
  actor: string;
  summary: string;
};

export type DemoPremiumRecord = {
  recordId: string;
  sourcePremium: Money;
  expectedPremium: Money;
  sourceReference: string;
};

export type DemoFinancialBasis = {
  sourceCommission: Money;
  expectedCommission: Money;
  recognizedClaim: Money;
  commissionBasisPoints: number;
  rule: {
    id: string;
    reinsuredAmount: Money;
    ratePerMille: string;
    periodFactor: string;
    rationale: string;
  };
};

export type OverviewFixture = {
  provenance: DemoProvenance;
  scope: ScopeRef;
  assessedAt: string;
  premiumRecords: DemoPremiumRecord[];
  financialBasis: DemoFinancialBasis;
  evidenceNote: string;
  releaseStatus: ReleaseStatus;
  releaseHeadline: string;
  releaseReason: string;
  pipeline: PipelineStock[];
  exceptions: DemoException[];
  openIssueCount: number;
  distinctRecordsAffected: number;
  statementGates: ControlGate[];
  settlementGates: ControlGate[];
  accounts: DemoAccountRow[];
  claimsAttention: DemoClaimAttention[];
  decisionEvidence: DecisionEvidenceRow[];
  recentActivity: DemoActivityEvent[];
};
