import assert from "node:assert/strict";
import test from "node:test";
import { readFile } from "node:fs/promises";
import ts from "typescript";
const source = await readFile(new URL("./filters.ts", import.meta.url), "utf8");
const { outputText } = ts.transpileModule(source, {
  compilerOptions: {
    module: ts.ModuleKind.ES2022,
    target: ts.ScriptTarget.ES2020,
  },
});
const { filterWork, filterCycles, compareMoney } = await import(
  `data:text/javascript;base64,${Buffer.from(outputText).toString("base64")}`
);
const items = [
  {
    id: "a",
    title: "Premium mismatch",
    entity: "POL-10",
    accountId: "BH-TL",
    cedantName: "Bahtera Life",
    periodId: "2026-Q2",
    owner: "TA Analyst",
    status: "blocked",
    category: "Premium validation",
    priority: "Critical",
    ageDays: 5,
    difference: "90071992547409931",
    dueDate: "2026-08-14",
  },
  {
    id: "b",
    title: "Claim review",
    entity: "CLAIM-20",
    accountId: "CK-TL",
    cedantName: "Cakrawala Life",
    periodId: "2025-Q1",
    owner: "TA Analyst",
    status: "attention",
    category: "Claims review",
    priority: "High",
    ageDays: 9,
    difference: null,
    dueDate: null,
  },
  {
    id: "c",
    title: "Release",
    entity: "ACCT-30",
    accountId: "BH-TL",
    cedantName: "Bahtera Life",
    periodId: "2026-Q1",
    owner: "TA Analyst",
    status: "ready_for_approval",
    category: "Statement controls",
    priority: "Normal",
    ageDays: 1,
    difference: "90071992547409930",
    dueDate: "2026-05-15",
  },
];
const defaults = {
  search: "",
  status: "all",
  category: "all",
  sort: "priority",
};
test("work search targets cedant, record and quarter without mutating source order", () => {
  assert.deepEqual(
    filterWork(items, { ...defaults, search: " pol-10 " }).map((w) => w.id),
    ["a"],
  );
  assert.equal(
    filterWork(items, { ...defaults, search: "cakrawala" }).length,
    1,
  );
  assert.equal(filterWork(items, { ...defaults, search: "2026-q1" }).length, 1);
  assert.deepEqual(
    items.map((w) => w.id),
    ["a", "b", "c"],
  );
});
test("combined queue status and category filters isolate the relevant operation", () => {
  assert.equal(
    filterWork(items, {
      ...defaults,
      status: "blocked",
      category: "Claims review",
    }).length,
    0,
  );
  assert.deepEqual(
    filterWork(items, {
      ...defaults,
      status: "attention",
      category: "Claims review",
    }).map((w) => w.id),
    ["b"],
  );
});
test("queue sorts priority, simulation age and exact large IDR differences", () => {
  assert.deepEqual(
    filterWork(items, defaults).map((w) => w.id),
    ["a", "b", "c"],
  );
  assert.deepEqual(
    filterWork(items, { ...defaults, sort: "age" }).map((w) => w.id),
    ["b", "a", "c"],
  );
  assert.deepEqual(
    filterWork(items, { ...defaults, sort: "difference" })
      .filter((w) => w.difference !== null)
      .map((w) => w.id),
    ["a", "c"],
  );
});
test("due-date sort keeps unavailable dates last", () =>
  assert.deepEqual(
    filterWork(items, { ...defaults, sort: "due" }).map((w) => w.id),
    ["c", "a", "b"],
  ));
test("no matching work remains empty rather than fabricating records", () =>
  assert.deepEqual(filterWork(items, { ...defaults, search: "absent" }), []));
test("monetary comparator preserves integer precision and unavailable semantics", () => {
  assert.equal(compareMoney("90071992547409931", "90071992547409930"), 1);
  assert.equal(compareMoney(null, "0"), 1);
  assert.equal(compareMoney(null, null), 0);
});
const cycles = [
  {
    accountId: "BH",
    cedantName: "Bahtera",
    periodLabel: "Q2 2026",
    periodId: "2026-Q2",
    datasetId: "v2-A",
    bankReference: "BANK-A",
    releaseStatus: "blocked",
    settlementStatus: "not_started",
    controlledStatement: "100",
  },
  {
    accountId: "CK",
    cedantName: "Cakrawala",
    periodLabel: "Q1 2026",
    periodId: "2026-Q1",
    datasetId: "v2-B",
    bankReference: "BANK-B",
    releaseStatus: "released",
    settlementStatus: "allocation_pending",
    controlledStatement: "200",
  },
];
test("statement and cash registers filter their own statuses and evidence references", () => {
  assert.deepEqual(
    filterCycles(cycles, "", "released", "statements", "period").map(
      (c) => c.accountId,
    ),
    ["CK"],
  );
  assert.deepEqual(
    filterCycles(
      cycles,
      "bank-b",
      "allocation_pending",
      "settlement",
      "amount",
    ).map((c) => c.accountId),
    ["CK"],
  );
  assert.deepEqual(
    filterCycles(cycles, "", "reconciled", "settlement", "period"),
    [],
  );
});
