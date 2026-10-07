import assert from "node:assert/strict";
import test from "node:test";
import { readFile } from "node:fs/promises";
import ts from "typescript";

// Reuse the installed compiler so tests also run on the app's Node 20 baseline.
// These two modules have type-only imports and no runtime dependencies.
async function loadDemoModule(filename) {
  const source = await readFile(new URL(filename, import.meta.url), "utf8");
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.ES2022,
      target: ts.ScriptTarget.ES2020,
    },
  });
  return import(
    `data:text/javascript;base64,${Buffer.from(outputText).toString("base64")}`
  );
}
const { overviewFixture } = await loadDemoModule("./overview-fixture.ts");
const { formatIdr, summarizeOverview } = await loadDemoModule(
  "./overview-summary.ts",
);

const summary = summarizeOverview(overviewFixture);

test("synthetic financial bridge reconciles to the master-spec scenario", () => {
  assert.equal(summary.sourcePremium, 600000n);
  assert.equal(summary.expectedPremium, 620000n);
  assert.equal(summary.sourceCommission, 75000n);
  assert.equal(summary.expectedCommission, 77500n);
  assert.equal(summary.claim, 100000n);
  assert.equal(summary.draftNet, 425000n);
  assert.equal(summary.expectedNet, 442500n);
  assert.equal(summary.netDelta, 17500n);
  assert.equal(
    summary.premiumDelta + summary.commissionEffect,
    summary.netDelta,
  );
});

test("commission deduction follows the same synthetic premium basis", () => {
  const bps = BigInt(overviewFixture.financialBasis.commissionBasisPoints);
  assert.equal(
    (summary.sourcePremium * bps) / 10000n,
    summary.sourceCommission,
  );
  assert.equal(
    (summary.expectedPremium * bps) / 10000n,
    summary.expectedCommission,
  );
  assert.equal(summary.commissionEffect, -2500n);
});

test("record stock is conserved separately for premium and claims", () => {
  for (const stock of overviewFixture.pipeline) {
    assert.equal(
      stock.buckets.reduce((sum, bucket) => sum + bucket.count, 0),
      stock.uniqueIncludedRecords,
    );
    assert.equal(
      stock.buckets.find((bucket) => bucket.stage === "cleared").count,
      0,
    );
  }
  assert.equal(
    overviewFixture.pipeline[0].uniqueIncludedRecords,
    overviewFixture.premiumRecords.length,
  );
  assert.equal(
    overviewFixture.pipeline[1].uniqueIncludedRecords,
    overviewFixture.claimsAttention.length,
  );
});

test("release, settlement and source coverage are separate denominators", () => {
  assert.equal(summary.satisfiedStatementGates, 2);
  assert.equal(overviewFixture.statementGates.length, 6);
  assert.equal(summary.satisfiedSettlementGates, 0);
  assert.equal(overviewFixture.settlementGates.length, 5);
  assert.deepEqual(
    [
      overviewFixture.provenance.sourceCoverage.available,
      overviewFixture.provenance.sourceCoverage.required,
    ],
    [3, 4],
  );
  assert.equal(overviewFixture.releaseStatus, "blocked");
});

test("exception links to the unchanged original record and rule", () => {
  const exception = summary.blockingExceptions[0];
  const record = overviewFixture.premiumRecords.find(
    (record) => record.recordId === exception.recordId,
  );
  assert.equal(record.sourcePremium.amount, "100000");
  assert.equal(record.expectedPremium.amount, "120000");
  assert.equal(
    BigInt(record.expectedPremium.amount) - BigInt(record.sourcePremium.amount),
    BigInt(exception.financialBasis.amount),
  );
  assert.equal(exception.ruleId, overviewFixture.financialBasis.rule.id);
  assert.equal(exception.sourceReference, record.sourceReference);
  assert.equal(exception.workflowState, "open");
  assert.equal(
    summary.blockingExceptions.length,
    overviewFixture.openIssueCount,
  );
});

test("fixture summaries derive totals, including integers beyond Number precision", () => {
  const fixture = structuredClone(overviewFixture);
  fixture.premiumRecords[0].sourcePremium.amount = "9007199254740993";
  fixture.premiumRecords[0].expectedPremium.amount = "9007199254760993";
  const changed = summarizeOverview(fixture);
  assert.equal(changed.sourcePremium, 9007199255240993n);
  assert.equal(changed.premiumDelta, 20000n);
  assert.equal(changed.netDelta, 17500n);
  assert.equal(
    overviewFixture.premiumRecords[0].sourcePremium.amount,
    "100000",
  );
});

test("unavailable actuarial results and incomplete human review remain explicit", () => {
  assert.match(
    overviewFixture.decisionEvidence.find((row) => row.metric === "A/E")
      .controlled,
    /Not calculated/,
  );
  assert.match(
    overviewFixture.claimsAttention[0].reviewStatus,
    /Awaiting human review/,
  );
  assert.equal(
    overviewFixture.statementGates.find((gate) => gate.id === "reviews")
      .complete,
    false,
  );
  assert.ok(
    overviewFixture.recentActivity.every(
      (event) => Date.parse(event.at) <= Date.parse(overviewFixture.assessedAt),
    ),
  );
  assert.match(overviewFixture.claimsAttention[0].coverageNote, /Not a fraud/);
});

test("IDR formatting distinguishes negative deductions and unknown is never zero", () => {
  assert.equal(formatIdr(-2500n, true), "− IDR 2,500");
  assert.equal(formatIdr(17500n, true), "+ IDR 17,500");
  assert.equal(formatIdr(0n, true), "IDR 0");
  assert.throws(() => formatIdr("Not calculated"));
});
