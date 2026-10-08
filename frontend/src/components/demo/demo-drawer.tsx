"use client";

import { displayOperation } from "@/lib/portfolio/filters";
import { useEffect, useRef } from "react";
import { X, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { formatIdr } from "@/lib/demo/format";
import { formatDisplayTimestamp } from "@/lib/formatting/datetime";
import { labelClass } from "@/components/overview/overview-section";
import { useDemo } from "./demo-provider";
import {
  CalculationBasis,
  ClaimReview,
  ControlChecklist,
  Facts,
  GateStatus,
  StageRecords,
} from "./demo-panels";

export function DemoDrawer() {
  const {
    snapshot,
    drawer,
    closeDrawer,
    openDrawer,
    returnFocus,
    perform,
    pending,
    error,
  } = useDemo();
  const lastPremiumRecord = useRef("DEMO-EX-01");
  useEffect(() => {
    if (drawer?.type === "exception") lastPremiumRecord.current = drawer.id;
  }, [drawer]);
  const popup = useRef<HTMLDivElement | null>(null);
  const drawerKey = drawer
    ? `${drawer.type}:${"id" in drawer ? drawer.id : "kind" in drawer ? drawer.kind : ""}`
    : "";
  useEffect(() => {
    popup.current?.scrollTo({ top: 0 });
  }, [drawerKey]);
  const rule =
    drawer?.type === "exception"
      ? snapshot?.validation.find((item) => item.id === drawer.id)
      : null;
  const record = snapshot?.records.find(
    (record) => record.id === rule?.recordId,
  );
  const trace =
    drawer?.type === "calculation"
      ? snapshot?.calculations.find((trace) => trace.id === drawer.id)
      : null;
  const source =
    drawer?.type === "source"
      ? snapshot?.sources.find((source) => source.id === drawer.id)
      : null;
  const event =
    drawer?.type === "audit"
      ? snapshot?.audit.find((event) => event.id === drawer.id)
      : null;
  const title = rule
    ? "Premium exception"
    : (trace?.title ??
      source?.name ??
      (event
        ? "Audit event"
        : drawer?.type === "claim"
          ? "Claim review"
          : drawer?.type === "controls"
            ? `${drawer.kind === "release" ? "Statement release" : "Settlement"} controls`
            : "Process stage"));
  return (
    <Sheet
      open={!!drawer}
      onOpenChange={(open) => {
        if (!open) closeDrawer();
      }}
    >
      <SheetContent
        ref={popup}
        finalFocus={returnFocus}
        showCloseButton={false}
        className="gap-0 overflow-y-auto shadow-none data-[side=right]:w-full data-[side=right]:sm:max-w-[620px]"
      >
        <SheetClose
          render={
            <Button
              variant="ghost"
              size="icon"
              aria-label="Close"
              className="absolute top-3 right-3 size-11"
            />
          }
        >
          <X aria-hidden />
        </SheetClose>
        <SheetHeader className="border-b border-border p-6 pr-16">
          <p className={`${labelClass} mb-3 text-primary`}>
            {source?.classification ??
              (drawer?.type === "claim"
                ? "SYNTHETIC SANDBOX DATA"
                : snapshot?.premiumClassification)}{" "}
            · {snapshot?.provenance.runId}
          </p>
          <SheetTitle className="text-2xl leading-8">{title}</SheetTitle>
          <SheetDescription className="mt-2 leading-6">
            Traceable sandbox evidence and explicit actions. Original source
            values are retained.
          </SheetDescription>
        </SheetHeader>
        {snapshot && drawer && (
          <div className="space-y-5 p-6">
            {error && (
              <p
                role="alert"
                className="border-l-2 border-status-warning bg-status-warning-bg p-3 text-sm leading-6"
              >
                {error}
              </p>
            )}
            <p
              role="status"
              className="text-xs leading-5 text-muted-foreground"
            >
              {pending ? "Updating accounting cycle…" : snapshot.notice}
            </p>
            {rule && record && (
              <>
                <div className="flex flex-wrap gap-2">
                  <GateStatus status={rule.status} />
                  <span className="self-center text-xs text-muted-foreground">
                    {rule.ruleId} · {rule.recordId}
                  </span>
                </div>
                <p className="text-sm leading-6">{rule.reason}</p>
                <Facts
                  rows={[
                    ["Original source", formatIdr(rule.sourceValue)],
                    ["Current controlled", formatIdr(rule.controlledValue)],
                    ["Expected premium", formatIdr(rule.expectedValue)],
                    ["Remaining difference", formatIdr(rule.difference, true)],
                  ]}
                />
                <div>
                  <p className={labelClass}>
                    {displayOperation(rule.ruleSource.label)}
                  </p>
                  <p className="mt-2 text-sm leading-6">
                    {rule.ruleSource.reference}
                  </p>
                  <p className="mt-2 text-xs leading-5 text-muted-foreground">
                    {rule.ruleSource.caveat}
                  </p>
                  <p className="mt-3 border-y border-border bg-secondary p-3 text-sm leading-6 tabular-nums">
                    {formatIdr(record.reinsuredAmount)} × {record.ratePerMille}‰
                    × {record.periodFactor} = {formatIdr(rule.expectedValue)}
                  </p>
                </div>
                <div>
                  <h3 className={labelClass}>Evidence</h3>
                  {rule.evidence.map((evidence) => (
                    <p key={evidence} className="mt-2 text-sm leading-6">
                      {evidence}
                    </p>
                  ))}
                </div>
                <p className="text-xs text-muted-foreground">
                  Evaluated {formatDisplayTimestamp(rule.evaluatedAt)} ·{" "}
                  {rule.workflowState.replaceAll("_", " ")}
                </p>
                <Button
                  variant="outline"
                  onClick={() =>
                    openDrawer({ type: "calculation", id: "premium" })
                  }
                >
                  Show calculation <ArrowRight aria-hidden />
                </Button>
                {rule.status === "blocked" ? (
                  <>
                    <Button
                      className="h-10 rounded-sm bg-foreground text-background hover:bg-foreground/85"
                      disabled={!!pending}
                      onClick={() =>
                        void perform(
                          `/demo/exceptions/${rule.id}/apply-correction`,
                          "Apply expected synthetic premium as a controlled override; retain original cedant source.",
                        )
                      }
                    >
                      Apply correction <ArrowRight aria-hidden />
                    </Button>
                    <p className="text-xs leading-5 text-muted-foreground">
                      USER ACTION · SANDBOX — updates a controlled working
                      value, reruns the engines and records an audit event. Real
                      source correction and checker approval are outside this
                      sandbox.
                    </p>
                  </>
                ) : (
                  <p className="text-sm text-status-success">
                    Premium rule passed.{" "}
                    {record.corrected
                      ? "Controlled correction is recorded; original source is preserved."
                      : "No correction required for this record."}
                  </p>
                )}
              </>
            )}
            {trace && (
              <>
                <div
                  className="flex flex-wrap gap-2"
                  aria-label="Calculation selection"
                >
                  {snapshot.calculations.map((item) => (
                    <Button
                      key={item.id}
                      variant={item.id === trace.id ? "secondary" : "outline"}
                      aria-pressed={item.id === trace.id}
                      onClick={() =>
                        openDrawer({ type: "calculation", id: item.id })
                      }
                    >
                      {item.title}
                    </Button>
                  ))}
                </div>
                <CalculationBasis trace={trace} />
                {trace.id === "premium" && (
                  <Button
                    variant="outline"
                    onClick={() =>
                      openDrawer({
                        type: "exception",
                        id: lastPremiumRecord.current,
                      })
                    }
                  >
                    Back to premium record <ArrowRight aria-hidden />
                  </Button>
                )}
              </>
            )}
            {drawer.type === "claim" && <ClaimReview snapshot={snapshot} />}
            {drawer.type === "controls" && (
              <ControlChecklist
                summary={snapshot[drawer.kind]}
                kind={drawer.kind}
              />
            )}
            {source && (
              <>
                <GateStatus
                  status={source.available ? "passed" : "not_started"}
                />
                <Facts
                  rows={[
                    ["Required for", source.requiredFor],
                    ["Mapping", source.mappingStatus],
                    ["Records", String(source.recordCount)],
                    [
                      "Available at",
                      formatDisplayTimestamp(source.availableAt),
                    ],
                  ]}
                />
                <p className="text-sm leading-6">{source.evidence}</p>
                <p className="text-xs leading-5 text-muted-foreground">
                  {source.reference}
                </p>
                {!source.available && (
                  <p className="text-sm leading-6 text-status-warning">
                    Future bank evidence is unavailable until you explicitly
                    advance the sandbox scenario after statement release.
                  </p>
                )}
              </>
            )}
            {drawer.type === "stage" && (
              <StageRecords snapshot={snapshot} id={drawer.id} />
            )}
            {event && (
              <>
                <Facts
                  rows={[
                    [
                      "Scenario timestamp",
                      formatDisplayTimestamp(event.timestamp),
                    ],
                    [
                      "Action recorded at",
                      event.recordedAt
                        ? formatDisplayTimestamp(event.recordedAt)
                        : "Canonical seed event",
                    ],
                    ["Actor", event.actor],
                    ["Entity", event.entity],
                    ["Account", event.accountId],
                    ["Accounting cycle", event.cycleId],
                    ["Run", event.runId],
                    ["Event type", event.demoMarker],
                  ]}
                />
                <h3 className="text-lg font-medium">
                  {displayOperation(event.action)}
                </h3>
                <div className="grid gap-4 sm:grid-cols-2">
                  {[
                    ["Before", event.previous],
                    ["After", event.current],
                  ].map(([label, value]) => (
                    <div key={String(label)}>
                      <p className={labelClass}>{String(label)}</p>
                      <pre className="mt-2 overflow-x-auto border-y border-border bg-secondary p-3 text-xs leading-5 whitespace-pre-wrap break-all">
                        {JSON.stringify(value, null, 2)}
                      </pre>
                    </div>
                  ))}
                </div>
                <p className="text-sm leading-6">{event.reason}</p>
                <p className="text-xs leading-5 text-muted-foreground">
                  Source: {event.source}
                </p>
              </>
            )}
            <footer className="border-t border-border pt-4 text-xs leading-5 text-muted-foreground">
              SYNTHETIC SANDBOX DATA. Calculations and gate decisions are
              supplied by FastAPI; actions do not affect real accounts.
            </footer>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
