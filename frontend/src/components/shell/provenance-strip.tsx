"use client";
import { useDemo } from "@/components/demo/demo-provider";
import {
  formatDisplayDate,
  formatDisplayTimestamp,
} from "@/lib/formatting/datetime";
import { cn } from "@/lib/utils";
export function ProvenanceStrip({ className }: { className?: string }) {
  const { snapshot, portfolio, register, isAccountView } = useDemo();
  return (
    <aside
      aria-label="Data provenance"
      className={cn("border-b border-border bg-secondary", className)}
    >
      <div className="mx-auto flex w-full max-w-[1680px] flex-wrap items-center gap-x-4 gap-y-1 px-4 py-2 text-[11px] leading-5 text-muted-foreground md:px-8">
        <strong className="border-l-2 border-primary pl-2 font-medium text-foreground">
          {isAccountView && snapshot?.premiumClassification === "IMPORTED DATA"
            ? "IMPORTED PREMIUM · SYNTHETIC CONTEXT"
            : "SYNTHETIC SANDBOX DATA"}
        </strong>
        <details className="relative">
          <summary className="cursor-pointer underline decoration-dotted underline-offset-2">Session storage</summary>
          <p className="absolute left-0 top-6 z-40 w-72 rounded-md border border-border bg-card p-3 text-xs leading-5 shadow-sm">
            Saved work persists in PostgreSQL across hosting sleep, restarts and deployments. Access stays isolated to this browser through an eight-hour signed session. Cookie expiry or clearing starts a new session; earlier evidence remains retained for the presenter.
          </p>
        </details>
        {isAccountView ? (
          snapshot ? (
            <>
              <span className="font-mono">
                {snapshot.scope.cycleId} · {snapshot.provenance.runId}
              </span>
              <span>
                As of {formatDisplayTimestamp(snapshot.provenance.asOf)}
              </span>
              <span>
                Cutoff {formatDisplayDate(snapshot.provenance.cutoffDate)}
              </span>
              <span className="tabular-nums">
                {snapshot.provenance.sourcesAvailable}/
                {snapshot.provenance.sourcesRequired} sandbox sources
              </span>
            </>
          ) : (
            <span>Awaiting selected accounting cycle</span>
          )
        ) : (
          <>
            <span>
              {register
                ? `${register.syntheticCycles} synthetic · ${register.importedCycles} imported premium cycles`
                : portfolio
                  ? `${portfolio.coverage.syntheticCycles} observed sandbox cycles · ${portfolio.coverage.importedCycles} imported cycles`
                  : "Registered observations only"}
            </span>
            <span className="ml-auto">All amounts in IDR</span>
          </>
        )}
      </div>
    </aside>
  );
}
