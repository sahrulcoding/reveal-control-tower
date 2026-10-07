import { ArrowRight, Check, Circle } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  RELEASE_STATUS_LABEL,
  toneForReleaseStatus,
} from "@/lib/domain/status";
import type { ControlGate, OverviewFixture } from "@/lib/demo/types";
import { formatIdr, summarizeOverview } from "@/lib/demo/overview-summary";
import {
  formatDisplayDate,
  formatDisplayTimestamp,
} from "@/lib/formatting/datetime";
import { OverviewSection, labelClass } from "./overview-section";

function GateDetails({
  title,
  gates,
}: {
  title: string;
  gates: ControlGate[];
}) {
  return (
    <details className="mt-3 text-sm">
      <summary className="w-fit cursor-pointer py-1 text-muted-foreground underline decoration-border-control underline-offset-4">
        {title}
      </summary>
      <ul className="mt-3 space-y-3">
        {gates.map((gate) => (
          <li key={gate.id} className="flex gap-2">
            {gate.complete ? (
              <Check
                className="mt-1 size-3.5 shrink-0 text-status-success"
                aria-hidden
              />
            ) : (
              <Circle
                className="mt-1 size-3.5 shrink-0 text-muted-foreground"
                aria-hidden
              />
            )}
            <div>
              <p className="font-medium">
                {gate.label}{" "}
                <span className="text-xs font-normal text-muted-foreground">
                  · {gate.complete ? "Satisfied" : "Pending"}
                </span>
              </p>
              <p className="mt-0.5 text-xs leading-5 text-muted-foreground">
                {gate.reason}
              </p>
            </div>
          </li>
        ))}
      </ul>
    </details>
  );
}

export function AccountReadiness({
  fixture,
  onInspect,
}: {
  fixture: OverviewFixture;
  onInspect: (id: string) => void;
}) {
  const summary = summarizeOverview(fixture);
  const blocker = summary.blockingExceptions[0];
  const account = fixture.accounts[0];
  return (
    <OverviewSection
      id="account-readiness"
      number="01"
      title="Account readiness"
      aside={fixture.scope.accountId}
    >
      <div className="grid grid-cols-12 border-t-2 border-t-primary border-b border-border bg-card">
        <div className="col-span-12 p-5 md:p-6 xl:col-span-8 xl:border-r xl:border-border">
          <p className={labelClass}>Needs your attention</p>
          <h3
            className="mt-3 text-[42px] leading-none font-semibold tracking-[-0.04em] uppercase md:text-5xl"
            style={{
              color: `var(--status-${toneForReleaseStatus(fixture.releaseStatus)})`,
            }}
          >
            {RELEASE_STATUS_LABEL[fixture.releaseStatus]}
          </h3>
          <p className="mt-4 text-lg leading-7 font-medium">
            {summary.blockingExceptions.length} blocking exception prevents
            statement release.
          </p>
          <p className="mt-2 max-w-xl text-sm leading-6 text-muted-foreground">
            Review the premium difference against the demo rate basis. Claim
            review and final sign-off also remain pending.
          </p>
          {blocker && (
            <Button
              className="mt-5 h-10 rounded-sm bg-foreground px-4 text-background hover:bg-foreground/85"
              onClick={() => onInspect(blocker.id)}
            >
              Review blocking exception <ArrowRight aria-hidden />
            </Button>
          )}
          <div className="mt-6 flex flex-wrap gap-x-8 gap-y-3 border-t border-border pt-4">
            <div>
              <p className={labelClass}>Premium difference</p>
              <p className="mt-1 text-xl font-medium tabular-nums">
                {formatIdr(summary.premiumDelta, true)}
              </p>
            </div>
            <div>
              <p className={labelClass}>Expected net impact</p>
              <p className="mt-1 text-xl font-medium tabular-nums">
                {formatIdr(summary.netDelta, true)}
              </p>
            </div>
          </div>
          <p className="mt-3 text-xs leading-5 text-muted-foreground">
            Expected impact only. No correction, approval or released statement
            has been recorded.
          </p>
        </div>
        <div className="col-span-12 border-t border-border p-5 md:p-6 xl:col-span-4 xl:border-t-0">
          <p className={labelClass}>Account control facts</p>
          <dl className="mt-3 divide-y divide-border text-sm">
            {[
              ["Cedant", fixture.scope.cedantName],
              ["Treaty", fixture.scope.treatyName],
              [
                "Period / currency",
                `${fixture.scope.periodLabel} / ${fixture.scope.currency}`,
              ],
              ["Data cutoff", formatDisplayDate(fixture.provenance.cutoffDate)],
              ["Responsible role", account.owner],
              ["Last assessed", formatDisplayTimestamp(fixture.assessedAt)],
            ].map(([label, value]) => (
              <div
                key={label}
                className="grid grid-cols-[1fr_1.5fr] gap-3 py-2.5"
              >
                <dt className="text-xs leading-5 text-muted-foreground">
                  {label}
                </dt>
                <dd className="text-right text-[13px] leading-5 font-medium tabular-nums break-words">
                  {value}
                </dd>
              </div>
            ))}
          </dl>
          <p className="mt-3 text-xs leading-5 text-muted-foreground">
            Fixed demo assessment. Human review has not been completed.
          </p>
        </div>
        <div className="col-span-12 grid grid-cols-1 border-t border-border bg-secondary/60 md:grid-cols-2">
          <div className="p-5 md:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h4 className="text-sm font-semibold">Statement release</h4>
              <span className="text-xs font-semibold text-status-danger uppercase">
                Blocked
              </span>
            </div>
            <p className="mt-2 text-sm">
              <strong className="tabular-nums">
                {summary.satisfiedStatementGates}/
                {fixture.statementGates.length}
              </strong>{" "}
              controls satisfied
            </p>
            <p className="mt-1 text-sm leading-6 text-muted-foreground">
              Premium validation is the immediate blocker; required reviews are
              still pending.
            </p>
            <GateDetails
              title="See release controls"
              gates={fixture.statementGates}
            />
          </div>
          <div className="border-t border-border p-5 md:border-t-0 md:border-l md:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h4 className="text-sm font-semibold">Settlement</h4>
              <span className="text-xs font-medium text-muted-foreground uppercase">
                Not started
              </span>
            </div>
            <p className="mt-2 text-sm">
              <strong className="tabular-nums">
                {summary.satisfiedSettlementGates}/
                {fixture.settlementGates.length}
              </strong>{" "}
              controls satisfied
            </p>
            <p className="mt-1 text-sm leading-6 text-muted-foreground">
              Awaiting statement release, then bank receipt and allocation. Bank
              evidence is unavailable at this cutoff.
            </p>
            <GateDetails
              title="See settlement controls"
              gates={fixture.settlementGates}
            />
          </div>
        </div>
      </div>
    </OverviewSection>
  );
}
