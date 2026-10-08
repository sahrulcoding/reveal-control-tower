import { useState } from "react";
import { Button } from "@/components/ui/button";
import type { Snapshot } from "@/lib/demo/contracts";
import { OverviewSection } from "@/components/overview/overview-section";
import { ValidationQueue } from "./demo-panels";
import { useDemo } from "./demo-provider";
export function ValidationModule({ snapshot }: { snapshot: Snapshot }) {
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("record");
  const [filter, setFilter] = useState("all");
  const { pending, perform } = useDemo();
  const results = snapshot.validation
    .filter(
      (result) =>
        (filter === "all" || result.status === filter) &&
        (!search.trim() ||
          [result.recordId, result.reason, result.id]
            .join(" ")
            .toLowerCase()
            .includes(search.trim().toLowerCase())),
    )
    .sort((a, b) =>
      sort === "exposure"
        ? BigInt(a.difference) > BigInt(b.difference)
          ? -1
          : BigInt(a.difference) < BigInt(b.difference)
            ? 1
            : 0
        : a.recordId.localeCompare(b.recordId),
    );
  return (
    <OverviewSection
      id="validation-queue"
      number="01"
      title="Validation rule queue"
      aside={`${snapshot.quality.validationPassed}/${snapshot.quality.validationEvaluated} rules passed`}
    >
      <p className="mb-4 text-xs leading-5 text-muted-foreground">
        Inspect a blocking record, verify the supplied rate basis, then apply a
        controlled correction. The original input stays preserved.
      </p>
      <div className="mb-4 flex flex-wrap items-end justify-between gap-4">
        <label className="grid gap-1 text-xs font-medium">
          Search records
          <input
            aria-label="Validation search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="ops-select"
            placeholder="Record or rule evidence"
          />
        </label>
        <label className="grid gap-1 text-xs">
          Sort
          <select
            aria-label="Validation sort"
            className="ops-select"
            value={sort}
            onChange={(e) => setSort(e.target.value)}
          >
            <option value="record">Record ID</option>
            <option value="exposure">Financial difference</option>
          </select>
        </label>
        <label className="text-xs font-medium text-muted-foreground">
          Status filter
          <select
            aria-label="Validation status filter"
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
            className="ml-3 h-10 rounded-sm border border-border-control bg-card px-3 text-sm text-foreground"
          >
            <option value="all">All results</option>
            <option value="blocked">Blocking</option>
            <option value="passed">Passed</option>
          </select>
        </label>
        <Button
          variant="outline"
          disabled={!!pending}
          onClick={() =>
            void perform(
              "/demo/validation/run",
              "Rerun deterministic premium rules against current controlled values.",
            )
          }
        >
          Rerun validation
        </Button>
      </div>
      <ValidationQueue results={results} />
      <p className="mt-4 text-sm leading-6 text-muted-foreground">
        {snapshot.premiumClassification} — input basis. {results.length}/
        {snapshot.validation.length} records shown · 0 warning rules
        implemented. The queue exposes source, controlled value, expected value
        and remaining difference. No AI anomaly score is used.
      </p>
    </OverviewSection>
  );
}
