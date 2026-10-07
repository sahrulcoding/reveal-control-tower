import { ArrowRight } from "lucide-react";
import type { Snapshot } from "@/lib/demo/contracts";
import { useDemo } from "@/components/demo/demo-provider";
import { OverviewSection, labelClass } from "./overview-section";
export function ProcessControl({ snapshot }: { snapshot: Snapshot }) {
  const { openDrawer } = useDemo();
  const pipeline = snapshot.pipeline[0];
  return (
    <OverviewSection
      id="process-control"
      number="02"
      title="Process control"
      aside={`${pipeline.included} premium records · current stock`}
    >
      <ol className="grid grid-cols-1 border-y border-border bg-card sm:grid-cols-5">
        {pipeline.stages.map((stage, index) => (
          <li
            key={stage.id}
            className={`border-b border-border last:border-b-0 sm:border-r sm:border-b-0 sm:last:border-r-0 ${stage.heldCount ? "bg-status-danger-bg" : ""}`}
          >
            <button
              type="button"
              className="w-full cursor-pointer p-4 text-left hover:bg-secondary/40"
              onClick={() => openDrawer({ type: "stage", id: stage.id })}
              aria-label={`Inspect ${stage.label} stage`}
            >
              <div className="flex items-center justify-between gap-2">
                <p
                  className={`${labelClass} ${stage.heldCount ? "text-status-danger" : ""}`}
                >
                  {stage.label}
                </p>
                {index < pipeline.stages.length - 1 && (
                  <ArrowRight
                    aria-hidden
                    className="size-3.5 rotate-90 text-muted-foreground sm:rotate-0"
                  />
                )}
              </div>
              <p className="mt-3 text-[28px] leading-8 font-medium tabular-nums">
                {stage.count}
              </p>
              <p className="mt-2 text-xs leading-5 text-muted-foreground">
                {stage.heldCount ? (
                  <span className="font-semibold text-status-danger">
                    + {stage.heldCount} on hold here
                  </span>
                ) : (
                  "Inspect current records"
                )}
              </p>
            </button>
          </li>
        ))}
      </ol>
      <div className="mt-3 grid gap-3 text-sm leading-6 lg:grid-cols-2">
        <p>
          {snapshot.blockingCount
            ? `${snapshot.blockingCount} premium record requires controlled correction before release.`
            : "No premium record is on hold. The next stage depends on reconciliation and sign-off."}
        </p>
        <p className="text-muted-foreground">
          Separate claim dataset: {snapshot.claim.reviewStatus.toLowerCase()}.
          Recording review does not approve a claim.
        </p>
      </div>
      <p className="mt-2 text-xs leading-5 text-muted-foreground">
        Mutually exclusive current positions, not a conversion funnel or
        cumulative completion. Click a stage to inspect its records.
      </p>
    </OverviewSection>
  );
}
