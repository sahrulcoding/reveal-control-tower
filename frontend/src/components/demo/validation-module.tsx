import { useState } from "react";
import { Button } from "@/components/ui/button";
import type { Snapshot } from "@/lib/demo/contracts";
import { OverviewSection } from "@/components/overview/overview-section";
import { ValidationQueue } from "./demo-panels";
import { useDemo } from "./demo-provider";
export function ValidationModule({ snapshot }: { snapshot: Snapshot }) {
  const [filter, setFilter] = useState("all");
  const { pending, perform } = useDemo();
  const results = snapshot.validation.filter(
    (result) => filter === "all" || result.status === filter,
  );
  return (
    <OverviewSection
      id="validation-queue"
      number="01"
      title="Validation rule queue"
      aside={`${snapshot.quality.validationPassed}/${snapshot.quality.validationEvaluated} rules passed`}
    >
      <div className="mb-4 flex flex-wrap items-end justify-between gap-4">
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
        SYNTHETIC SANDBOX DATA — rate basis. The queue exposes source,
        controlled value, expected value and remaining difference. No AI anomaly
        score is used.
      </p>
    </OverviewSection>
  );
}
