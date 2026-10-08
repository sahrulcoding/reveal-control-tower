import type { Snapshot } from "@/lib/demo/contracts";

export type StageId =
  | "intake"
  | "quality"
  | "validation"
  | "claims"
  | "reconciliation"
  | "statement"
  | "settlement"
  | "audit";
export type StageState =
  "Not started" | "In progress" | "Review required" | "Blocked" | "Completed";
export type WorkflowStep = {
  id: StageId;
  label: string;
  state: StageState;
  basis: string;
};

// Presentation of authoritative controls only. This never authorizes an action
// or computes an amount; eligibility and mutations remain in FastAPI.
export function accountLifecycle(s: Snapshot) {
  const gate = (id: string) => s.release.gates.find((g) => g.id === id);
  const passed = (id: string) => gate(id)?.status === "passed";
  const released = s.release.status === "released";
  const settled = s.settlement.status === "reconciled";
  const steps: WorkflowStep[] = [
    {
      id: "intake",
      label: "Intake",
      state: passed("source-completeness") ? "Completed" : "Blocked",
      basis: "Required release sources; bank evidence is assessed separately.",
    },
    {
      id: "quality",
      label: "Quality",
      state: passed("mapping") ? "Completed" : "Review required",
      basis:
        "Implemented source mapping control; not certification of all 106 fields.",
    },
    {
      id: "validation",
      label: "Validation",
      state: s.blockingCount
        ? "Blocked"
        : passed("premium-validation")
          ? "Completed"
          : "Not started",
      basis: `${s.quality.validationPassed}/${s.quality.validationEvaluated} implemented premium rules passed.`,
    },
    {
      id: "claims",
      label: "Claims Review",
      state: passed("claims-review") ? "Completed" : "Review required",
      basis:
        "Recorded review of the contestability flag; not claim adjudication.",
    },
    {
      id: "reconciliation",
      label: "Reconciliation",
      state: passed("reconciliation-review")
        ? "Completed"
        : s.blockingCount
          ? "Blocked"
          : "Review required",
      basis: "Controlled statement bridge and recorded explanation review.",
    },
    {
      id: "statement",
      label: "Statement",
      state: released
        ? "Completed"
        : s.release.status === "blocked"
          ? "Blocked"
          : "Review required",
      basis: `${s.release.satisfied}/${s.release.required} release controls passed; sign-off and release remain explicit.`,
    },
    {
      id: "settlement",
      label: "Settlement",
      state: settled
        ? "Completed"
        : !released
          ? "Not started"
          : s.financial.bankReceived === null
            ? "In progress"
            : "Review required",
      basis:
        "Released statement, receipt evidence, allocation and zero residual are separate controls.",
    },
    {
      id: "audit",
      label: "Audit",
      state: s.audit.length ? "In progress" : "Not started",
      basis: `${s.audit.length} retained events. Evidence is available throughout the cycle, not a final approval gate.`,
    },
  ];
  let next: {
    stage: StageId;
    label: string;
    outcome: string;
    drawer?: "exception" | "release" | "claim";
  };
  if (!passed("source-completeness"))
    next = {
      stage: "intake",
      label: "Inspect required sources",
      outcome: "Identify which release source is missing.",
    };
  else if (!passed("mapping"))
    next = {
      stage: "quality",
      label: "Review source mapping",
      outcome: "Inspect the field coverage required for validation.",
    };
  else if (s.blockingCount)
    next = {
      stage: "validation",
      label: "Review premium exception",
      outcome:
        "Inspect the difference before applying a controlled correction. Commission and statement recalculate together.",
      drawer: "exception",
    };
  else if (!passed("premium-validation"))
    next = {
      stage: "validation",
      label: "Run validation",
      outcome: "Evaluate the current controlled records.",
    };
  else if (!passed("claims-review"))
    next = {
      stage: "claims",
      label: "Review claim evidence",
      outcome:
        "Record a review of the flag; claim amount and adjudication remain unchanged.",
      drawer: "claim",
    };
  else if (!passed("reconciliation-review"))
    next = {
      stage: "reconciliation",
      label: "Review statement bridge",
      outcome:
        "Check premium and commission effects, then record the reconciliation review.",
    };
  else if (!passed("analyst-sign-off"))
    next = {
      stage: "statement",
      label: "Review sign-off controls",
      outcome: "Record analyst sign-off after all preceding controls pass.",
      drawer: "release",
    };
  else if (!released)
    next = {
      stage: "statement",
      label: "Review statement for release",
      outcome:
        "Release records an immutable version. It does not receive or allocate cash.",
      drawer: "release",
    };
  else if (s.financial.bankReceived === null)
    next = {
      stage: "settlement",
      label: "Inspect receipt readiness",
      outcome:
        "Reveal the seeded receipt explicitly, then compare it with the released statement.",
    };
  else if (!settled)
    next = {
      stage: "settlement",
      label:
        s.financial.allocated === null
          ? "Review receipt allocation"
          : "Inspect unmatched residual",
      outcome:
        s.financial.allocated === null
          ? "Allocate the evidenced receipt through settlement controls."
          : "A nonzero residual stays unresolved; inspect evidence before further action.",
    };
  else
    next = {
      stage: "audit",
      label: "Inspect cycle audit",
      outcome:
        "The cycle is settled. Inspect the recorded actions and evidence.",
    };
  return {
    steps,
    next,
    current: steps.find((step) => step.id === next.stage)!,
    outstanding: s.release.gates.filter((g) => g.status !== "passed"),
    settled,
  };
}
