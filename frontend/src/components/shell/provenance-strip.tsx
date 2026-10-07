"use client";

import { StatusBadge } from "@/components/shared/status-badge";
import { overviewFixture } from "@/lib/demo/overview-fixture";
import { formatDisplayDate, formatDisplayTimestamp } from "@/lib/formatting/datetime";
import { cn } from "@/lib/utils";

export function ProvenanceStrip({ className }: { className?: string }) {
  const { provenance, scope } = overviewFixture;

  return (
    <div
      className={cn(
        "flex min-h-8 flex-wrap items-center gap-x-3 gap-y-1 border-b border-sidebar-border bg-card px-4 py-1.5 text-xs leading-4 text-muted-foreground md:px-6",
        className
      )}
    >
      <StatusBadge tone="info" className="uppercase">
        {provenance.label}
      </StatusBadge>
      <span>Run {provenance.runId}</span>
      <span>As of {formatDisplayTimestamp(provenance.asOf)}</span>
      <span>Cutoff {formatDisplayDate(provenance.cutoffDate)}</span>
      <span>Demo clock {formatDisplayTimestamp(provenance.demoClock)}</span>
      <span>{provenance.sourceCoverage.summary}</span>
      <span>
        {scope.cedantName} · {scope.treatyName} · {scope.periodLabel} ·{" "}
        {scope.currency}
      </span>
    </div>
  );
}
