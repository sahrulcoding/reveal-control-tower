import assert from "node:assert/strict";
import test from "node:test";
import { readFile } from "node:fs/promises";
import ts from "typescript";
const source = await readFile(new URL("./format.ts", import.meta.url), "utf8");
const { outputText } = ts.transpileModule(source, {
  compilerOptions: {
    module: ts.ModuleKind.ES2022,
    target: ts.ScriptTarget.ES2020,
  },
});
const { formatIdr } = await import(
  `data:text/javascript;base64,${Buffer.from(outputText).toString("base64")}`
);
test("financial display preserves exact integer strings and deduction signs", () => {
  assert.equal(formatIdr("17500", true), "+ IDR 17,500");
  assert.equal(formatIdr("-2500", true), "− IDR 2,500");
  assert.equal(formatIdr("9007199254740993"), "IDR 9,007,199,254,740,993");
});
test("unavailable evidence remains unavailable, distinct from a calculated zero", () => {
  assert.equal(formatIdr(null), "Not available");
  assert.equal(formatIdr("0"), "IDR 0");
  assert.throws(() => formatIdr("Not calculated"));
});
