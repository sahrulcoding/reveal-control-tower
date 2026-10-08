import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import ts from "typescript";
const source = await readFile(
  new URL("./lifecycle.ts", import.meta.url),
  "utf8",
);
const { outputText } = ts.transpileModule(source, {
  compilerOptions: {
    module: ts.ModuleKind.ES2022,
    target: ts.ScriptTarget.ES2020,
  },
});
const { accountLifecycle } = await import(
  `data:text/javascript;base64,${Buffer.from(outputText).toString("base64")}`
);
function snapshot() {
  return {
    blockingCount: 1,
    quality: { validationPassed: 2, validationEvaluated: 3 },
    release: {
      status: "blocked",
      satisfied: 2,
      required: 6,
      gates: [
        "source-completeness",
        "mapping",
        "premium-validation",
        "claims-review",
        "reconciliation-review",
        "analyst-sign-off",
      ].map((id, i) => ({ id, status: i < 2 ? "passed" : "not_started" })),
    },
    settlement: { status: "not_started" },
    financial: { bankReceived: null, allocated: null, residual: null },
    audit: [{ id: "seed" }],
  };
}
function pass(s, id) {
  s.release.gates.find((g) => g.id === id).status = "passed";
}
test("canonical blocked cycle recommends evidence inspection, not automatic correction", () => {
  const s = snapshot(),
    before = structuredClone(s),
    m = accountLifecycle(s);
  assert.equal(m.steps.length, 8);
  assert.equal(m.next.stage, "validation");
  assert.equal(m.next.drawer, "exception");
  assert.equal(m.steps.find((x) => x.id === "reconciliation").state, "Blocked");
  assert.equal(m.steps.find((x) => x.id === "settlement").state, "Not started");
  assert.deepEqual(s, before);
});
test("missing source and mapping precede premium actions", () => {
  const s = snapshot();
  s.release.gates[0].status = "blocked";
  assert.equal(accountLifecycle(s).next.stage, "intake");
  pass(s, "source-completeness");
  s.release.gates[1].status = "attention";
  assert.equal(accountLifecycle(s).next.stage, "quality");
});
test("correction does not complete claim review or statement release", () => {
  const s = snapshot();
  s.blockingCount = 0;
  pass(s, "premium-validation");
  s.release.status = "review_required";
  assert.equal(accountLifecycle(s).next.stage, "claims");
  assert.equal(
    accountLifecycle(s).steps.find((x) => x.id === "statement").state,
    "Review required",
  );
  pass(s, "claims-review");
  assert.equal(accountLifecycle(s).next.stage, "reconciliation");
  pass(s, "reconciliation-review");
  assert.equal(accountLifecycle(s).next.drawer, "release");
  pass(s, "analyst-sign-off");
  assert.equal(accountLifecycle(s).next.label, "Review statement for release");
});
test("release is separate from receipt evidence and allocation", () => {
  const s = snapshot();
  s.blockingCount = 0;
  s.release.gates.forEach((g) => (g.status = "passed"));
  s.release.status = "released";
  assert.equal(accountLifecycle(s).next.label, "Inspect receipt readiness");
  assert.equal(accountLifecycle(s).steps[6].state, "In progress");
  s.financial.bankReceived = "442500";
  assert.equal(accountLifecycle(s).next.label, "Review receipt allocation");
  s.financial.allocated = "442500";
  s.financial.residual = "5000";
  s.settlement.status = "allocation_pending";
  assert.equal(accountLifecycle(s).next.label, "Inspect unmatched residual");
  assert.equal(accountLifecycle(s).settled, false);
  s.financial.residual = "0";
  s.settlement.status = "reconciled";
  assert.equal(accountLifecycle(s).next.stage, "audit");
  assert.equal(accountLifecycle(s).steps[6].state, "Completed");
});
test("audit evidence runs throughout the lifecycle and never implies approval", () => {
  const s = snapshot();
  assert.equal(accountLifecycle(s).steps[7].state, "In progress");
  assert.equal(accountLifecycle(s).settled, false);
  s.audit = [];
  assert.equal(accountLifecycle(s).steps[7].state, "Not started");
});
