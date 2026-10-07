"use client";

import { useDemo } from "@/components/demo/demo-provider";
import {
  formatDisplayDate,
  formatDisplayTimestamp,
} from "@/lib/formatting/datetime";
import { cn } from "@/lib/utils";

export function ProvenanceStrip({ className }: { className?: string }) {
  const { snapshot } = useDemo();
  if (!snapshot)
    return (
      <aside
        aria-label="Demo data provenance"
        className="border-b border-border bg-secondary px-4 py-3 text-xs md:px-8"
      >
        <strong className="border-l-2 border-primary pl-2">
          DEMO DATA — SYNTHETIC
        </strong>
        <span className="ml-4 text-muted-foreground">
          Awaiting authoritative demo snapshot
        </span>
      </aside>
    );
  const { provenance, scope } = snapshot;

  return (
    <aside
      aria-label="Demo data provenance"
      className={cn("border-b border-border bg-secondary", className)}
    >
      <div className="mx-auto flex w-full max-w-[1680px] flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3 text-xs leading-5 text-muted-foreground md:px-8">
        <strong className="border-l-2 border-primary pl-2 font-semibold tracking-[0.06em] text-foreground uppercase">
          {provenance.label}
        </strong>
        <span>
          Run{" "}
          <span className="font-mono text-foreground">{provenance.runId}</span>
        </span>
        <span className="border-l border-border pl-4">
          As of{" "}
          <time dateTime={provenance.asOf}>
            {formatDisplayTimestamp(provenance.asOf)}
          </time>
        </span>
        <span className="border-l border-border pl-4">
          Cutoff{" "}
          <time dateTime={provenance.cutoffDate}>
            {formatDisplayDate(provenance.cutoffDate)}
          </time>
        </span>
        <span className="border-l border-border pl-4 tabular-nums">
          {provenance.sourceSummary}
        </span>
        <details className="open:basis-full">
          <summary className="w-fit cursor-pointer text-xs underline decoration-border-control underline-offset-4">
            Snapshot basis
          </summary>
          <div className="mt-2 flex flex-wrap gap-x-6 gap-y-1">
            <span>
              Demo clock{" "}
              <time dateTime={provenance.demoClock}>
                {formatDisplayTimestamp(provenance.demoClock)}
              </time>
            </span>
            <span>
              Snapshot scope: {scope.cedantName} · {scope.treatyName} ·{" "}
              {scope.periodLabel} · {scope.currency}
            </span>
          </div>
        </details>
      </div>
    </aside>
  );
}
