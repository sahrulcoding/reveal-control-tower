import { ArrowRight } from "lucide-react";
import type { OverviewFixture } from "@/lib/demo/types";
import type { PipelineStage } from "@/lib/domain/status";
import { OverviewSection, labelClass } from "./overview-section";

const stages: { id: PipelineStage; label: string }[] = [
  { id: "received", label: "Received" },
  { id: "standardized", label: "Standardized" },
  { id: "validated", label: "Validated" },
  { id: "reconciled", label: "Reconciled" },
  { id: "cleared", label: "Ready" },
];

export function ProcessControl({ fixture }: { fixture: OverviewFixture }) {
  const premium = fixture.pipeline.find(
    (stock) => stock.dataset === "premium",
  )!;
  const held = premium.buckets.find((bucket) => bucket.stage === "on_hold")!;
  const claims = fixture.pipeline.find((stock) => stock.dataset === "claims")!;
  const heldClaims = claims.buckets.find(
    (bucket) => bucket.stage === "on_hold",
  )!;
  return (
    <OverviewSection
      id="process-control"
      number="02"
      title="Process control"
      aside={`${premium.uniqueIncludedRecords} premium records · current stock`}
    >
      <ol className="grid grid-cols-1 border-y border-border bg-card sm:grid-cols-5">
        {stages.map((stage, index) => {
          const count = premium.buckets.find(
            (bucket) => bucket.stage === stage.id,
          )!.count;
          const blocked = held.count > 0 && held.holdOrigin === stage.id;
          return (
            <li
              key={stage.id}
              className={`relative border-b border-border p-4 last:border-b-0 sm:border-r sm:border-b-0 sm:last:border-r-0 ${blocked ? "bg-status-danger-bg" : ""}`}
            >
              <div className="flex items-center justify-between gap-2">
                <p
                  className={`${labelClass} ${blocked ? "text-status-danger" : ""}`}
                >
                  {stage.label}
                </p>
                {index < stages.length - 1 && (
                  <ArrowRight
                    aria-hidden
                    className="size-3.5 rotate-90 text-muted-foreground sm:rotate-0"
                  />
                )}
              </div>
              <p className="mt-3 text-[28px] leading-8 font-medium tabular-nums">
                {count}
              </p>
              <p className="mt-2 text-xs leading-5 text-muted-foreground">
                {blocked ? (
                  <span className="font-semibold text-status-danger">
                    + {held.count} on hold here
                  </span>
                ) : (
                  "Currently at this stage"
                )}
              </p>
            </li>
          );
        })}
      </ol>
      <div className="mt-3 grid gap-3 text-sm leading-6 lg:grid-cols-2">
        <p>
          <span className="font-medium">
            {held.count} premium record requires correction
          </span>
          <span className="text-muted-foreground">
            {" "}
            before the controlled statement can be released.
          </span>
        </p>
        <p className="text-muted-foreground">
          Separate claims dataset: {heldClaims.count}/
          {claims.uniqueIncludedRecords} record on hold at Standardization,
          awaiting human review.
        </p>
      </div>
      <p className="mt-2 text-xs leading-5 text-muted-foreground">
        Counts are mutually exclusive current positions, not cumulative
        throughput. Held premium records are shown separately from the{" "}
        {premium.buckets.find((bucket) => bucket.stage === "validated")!.count}{" "}
        at Validated; no record is Ready.
      </p>
    </OverviewSection>
  );
}
