import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Snapshot } from "@/lib/demo/contracts";
import { formatIdr, stateLabel } from "@/lib/demo/format";
import {
  formatDisplayDate,
  formatDisplayTimestamp,
} from "@/lib/formatting/datetime";
import { useDemo } from "@/components/demo/demo-provider";
import { OverviewSection, labelClass } from "./overview-section";

const headlines: Record<string, string> = {
  blocked: "Blocked",
  review_required: "Review required",
  ready_for_approval: "Ready for release",
  released: "Released",
};
export function AccountReadiness({ snapshot }: { snapshot: Snapshot }) {
  const { openDrawer } = useDemo();
  const { release, settlement, financial: f } = snapshot;
  const blocker = snapshot.validation.find(
    (result) => result.status === "blocked",
  );
  return (
    <OverviewSection
      id="account-readiness"
      number="01"
      title="Account readiness"
      aside={snapshot.scope.accountId}
    >
      <div className="grid grid-cols-12 border-t-2 border-t-primary border-b border-border bg-card">
        <div className="col-span-12 p-5 md:p-6 xl:col-span-8 xl:border-r xl:border-border">
          <p className={labelClass}>
            {blocker
              ? "Needs your attention"
              : release.status === "released"
                ? "Statement release recorded"
                : "Ready for analyst review"}
          </p>
          <h3
            className={`mt-3 text-[30px] leading-[1.1] font-semibold tracking-[-0.04em] uppercase md:text-[36px] ${release.status === "blocked" ? "text-status-danger" : release.status === "released" || release.status === "ready_for_approval" ? "text-status-success" : "text-foreground"}`}
          >
            {headlines[release.status] ?? stateLabel(release.status)}
          </h3>
          <p className="mt-4 text-lg leading-7 font-medium">
            {blocker
              ? `${snapshot.blockingCount} blocking exception prevents statement release.`
              : release.status === "released"
                ? "The controlled statement is released. Settlement has separate controls."
                : release.satisfied === release.required
                  ? "All release controls passed. You can record the release."
                  : "Premium validation passed. Complete the remaining review controls."}
          </p>
          <p className="mt-2 max-w-xl text-sm leading-6 text-muted-foreground">
            {blocker
              ? "Review the premium difference against the supplied rate basis. Claim review and final sign-off also remain pending."
              : "Review the checklist for the next eligible action. Bank evidence remains separate from statement release."}
          </p>
          <Button
            className="mt-5 h-10 rounded-sm bg-foreground px-4 text-background hover:bg-foreground/85"
            onClick={() =>
              openDrawer(
                blocker
                  ? { type: "exception", id: blocker.id }
                  : { type: "controls", kind: "release" },
              )
            }
          >
            {blocker ? "Review blocking exception" : "Review release controls"}{" "}
            <ArrowRight aria-hidden />
          </Button>
          <div className="mt-6 flex flex-wrap gap-x-8 gap-y-3 border-t border-border pt-4">
            <div>
              <p className={labelClass}>Source → expected premium</p>
              <p className="mt-1 text-xl font-medium tabular-nums">
                {formatIdr(f.premiumCorrection, true)}
              </p>
            </div>
            <div>
              <p className={labelClass}>Net statement adjustment</p>
              <p className="mt-1 text-xl font-medium tabular-nums">
                {formatIdr(f.netAdjustment, true)}
              </p>
            </div>
          </div>
          <p className="mt-3 text-xs leading-5 text-muted-foreground">
            {release.status === "released"
              ? "Release recorded. This is an accounting adjustment, not received cash."
              : "Calculated expected impact. Controlled working values require the remaining release controls."}
          </p>
        </div>
        <div className="col-span-12 border-t border-border p-5 md:p-6 xl:col-span-4 xl:border-t-0">
          <p className={labelClass}>Account control facts</p>
          <dl className="mt-3 divide-y divide-border text-sm">
            {[
              ["Cedant", snapshot.scope.cedantName],
              ["Treaty", snapshot.scope.treatyName],
              [
                "Period / currency",
                `${snapshot.scope.periodLabel} / ${snapshot.scope.currency}`,
              ],
              [
                "Data cutoff",
                formatDisplayDate(snapshot.provenance.cutoffDate),
              ],
              [
                "Responsible role",
                snapshot.responsibleRole.replace(" — Demo", ""),
              ],
              ["Last assessed", formatDisplayTimestamp(snapshot.assessedAt)],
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
            Scenario clock and workflow state update through explicit, audited
            actions.
          </p>
        </div>
        <div className="col-span-12 grid grid-cols-1 border-t border-border bg-secondary/60 md:grid-cols-2">
          {[
            ["release", "Statement release", release],
            ["settlement", "Settlement", settlement],
          ].map(([kind, title, raw]) => {
            const control = raw as Snapshot["release"];
            return (
              <div
                key={String(kind)}
                className="border-border p-5 even:border-t md:p-6 md:even:border-t-0 md:even:border-l"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className="text-sm font-semibold">{String(title)}</h4>
                  <span
                    className={`text-xs font-semibold uppercase ${control.status === "blocked" ? "text-status-danger" : control.status === "released" || control.status === "reconciled" ? "text-status-success" : "text-muted-foreground"}`}
                  >
                    {stateLabel(control.status)}
                  </span>
                </div>
                <p className="mt-2 text-sm">
                  <strong className="tabular-nums">
                    {control.satisfied}/{control.required}
                  </strong>{" "}
                  controls passed
                </p>
                <p className="mt-1 text-sm leading-6 text-muted-foreground">
                  {kind === "release"
                    ? "Source, validation, claim review, reconciliation and analyst sign-off."
                    : "Statement release, bank evidence, allocation and residual are separate checks."}
                </p>
                <Button
                  variant="link"
                  className="mt-2 px-0 text-sm font-normal text-muted-foreground underline decoration-border-control underline-offset-4"
                  onClick={() =>
                    openDrawer({
                      type: "controls",
                      kind: kind as "release" | "settlement",
                    })
                  }
                >
                  See {kind === "release" ? "release" : "settlement"} controls
                </Button>
              </div>
            );
          })}
        </div>
      </div>
    </OverviewSection>
  );
}
