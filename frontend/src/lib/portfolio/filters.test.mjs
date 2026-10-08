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
const {
  parsePortfolioFilters,
  changeFilter,
  contextualTreaties,
  accountLink,
  defaultFilters,
} = await import(
  `data:text/javascript;base64,${Buffer.from(outputText).toString("base64")}`
);
test("portfolio defaults to all cedants and Q2 2026, without a currency selector", () => {
  assert.deepEqual(
    parsePortfolioFilters(new URLSearchParams()),
    defaultFilters,
  );
  assert.equal("currency" in defaultFilters, false);
});
test("cedant and product changes reset dependent treaty, quarter changes preserve it", () => {
  const filters = { ...defaultFilters, cedant: "bahtera", treaty: "demo-tl" };
  assert.equal(changeFilter(filters, "cedant", "cakrawala").treaty, "all");
  assert.equal(
    changeFilter(filters, "businessLine", "credit-life").treaty,
    "all",
  );
  assert.equal(changeFilter(filters, "period", "2025-Q1").treaty, "demo-tl");
});
test("treaty choices are contextual and unsupported products have no treaty references", () => {
  const catalog = {
    treaties: [
      { id: "demo-tl", cedantId: "bahtera", businessLineId: "term-life" },
      {
        id: "sandbox-ck-tl",
        cedantId: "cakrawala",
        businessLineId: "term-life",
      },
    ],
  };
  assert.deepEqual(
    contextualTreaties(catalog, { ...defaultFilters, cedant: "cakrawala" }).map(
      (t) => t.id,
    ),
    ["sandbox-ck-tl"],
  );
  assert.deepEqual(
    contextualTreaties(catalog, {
      ...defaultFilters,
      businessLine: "credit-life",
    }),
    [],
  );
});
test("drill-down retains filter context and explicit account/quarter identity", () => {
  const filters = {
    cedant: "cakrawala",
    businessLine: "term-life",
    treaty: "sandbox-ck-tl",
    period: "2025-Q1",
  };
  const url = new URL(
    accountLink("SANDBOX-CK-TL", "2026-Q2", "validation", filters),
    "http://localhost",
  );
  assert.equal(url.pathname, "/accounts/SANDBOX-CK-TL");
  assert.equal(url.searchParams.get("period"), "2026-Q2");
  assert.equal(url.searchParams.get("view"), "validation");
  assert.equal(url.searchParams.get("cedant"), "cakrawala");
  assert.equal(url.searchParams.get("treaty"), "sandbox-ck-tl");
});
test("unrecognized deep-link filters are retained for authoritative API rejection", () => {
  assert.equal(
    parsePortfolioFilters(new URLSearchParams("period=2027-Q1")).period,
    "2027-Q1",
  );
});

test("case-rule classification remains distinct from case facts in presentation", async () => {
  const { displayOperation } = await import(
    `data:text/javascript;base64,${Buffer.from(outputText).toString("base64")}`
  );
  assert.equal(
    displayOperation("CASE RULE — Term Life"),
    "CASE RULE — Term Life",
  );
  assert.equal(
    displayOperation("CASE FACT · cedant scope"),
    "CASE FACT · cedant scope",
  );
});
