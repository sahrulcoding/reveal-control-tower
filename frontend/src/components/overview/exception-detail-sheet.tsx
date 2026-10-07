import type { RefObject } from "react";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import type { DemoException, OverviewFixture } from "@/lib/demo/types";
import { formatIdr } from "@/lib/demo/overview-summary";
import { formatDisplayTimestamp } from "@/lib/formatting/datetime";
import { labelClass } from "./overview-section";

export function ExceptionDetailSheet({
  fixture,
  exception,
  onClose,
  returnFocus,
}: {
  fixture: OverviewFixture;
  exception: DemoException | null;
  onClose: () => void;
  returnFocus: RefObject<HTMLElement | null>;
}) {
  const record = fixture.premiumRecords.find(
    (record) => record.recordId === exception?.recordId,
  );
  const rule = fixture.financialBasis.rule;
  const event = fixture.recentActivity.find((event) =>
    event.summary.includes("blocking exception"),
  );
  return (
    <Sheet
      open={exception !== null}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <SheetContent
        finalFocus={returnFocus}
        showCloseButton={false}
        className="gap-0 overflow-y-auto shadow-none data-[side=right]:w-full data-[side=right]:sm:max-w-[600px]"
      >
        <SheetClose
          render={
            <Button
              variant="ghost"
              size="icon"
              className="absolute top-3 right-3 size-11"
              aria-label="Close"
            />
          }
        >
          <X aria-hidden />
        </SheetClose>
        <SheetHeader className="border-b border-border p-6 pr-14">
          <p className={`${labelClass} mb-3 text-primary`}>
            Read-only evidence · {fixture.provenance.runId}
          </p>
          <SheetTitle className="text-2xl leading-8">
            Premium exception
          </SheetTitle>
          <SheetDescription className="mt-2 leading-6">
            {exception?.recordId} · {exception?.id}. Review the original basis
            before any correction or release.
          </SheetDescription>
        </SheetHeader>
        {exception && record && (
          <div className="space-y-6 p-6">
            <div className="border-l-2 border-status-danger bg-status-danger-bg px-4 py-3">
              <p className="text-sm font-semibold text-status-danger">
                Blocking · Needs review
              </p>
              <p className="mt-1 text-sm leading-6">{exception.summary}.</p>
            </div>
            <section aria-label="Value comparison">
              <h3 className={labelClass}>Source versus expected</h3>
              <dl className="mt-3 divide-y divide-border border-y border-border">
                {[
                  ["Original value", formatIdr(record.sourcePremium.amount)],
                  ["Expected value", formatIdr(record.expectedPremium.amount)],
                  [
                    "Difference",
                    formatIdr(
                      BigInt(record.expectedPremium.amount) -
                        BigInt(record.sourcePremium.amount),
                      true,
                    ),
                  ],
                ].map(([label, value]) => (
                  <div
                    key={label}
                    className="flex flex-wrap justify-between gap-3 py-3"
                  >
                    <dt className="text-sm text-muted-foreground">{label}</dt>
                    <dd className="text-lg font-medium tabular-nums">
                      {value}
                    </dd>
                  </div>
                ))}
              </dl>
              <p className="mt-3 text-xs leading-5 text-muted-foreground">
                Expected is a demo rule result, not an approved replacement.
                Original source value remains intact.
              </p>
            </section>
            <section aria-label="Source reference">
              <h3 className={labelClass}>Source reference</h3>
              <p className="mt-2 text-sm leading-6">
                {exception.sourceReference}
              </p>
              <p className="mt-2 text-xs leading-5 text-muted-foreground">
                Synthetic locator only. No original cedant file is imported.
              </p>
            </section>
            <section aria-label="Rule rationale">
              <h3 className={labelClass}>
                Rule / rationale · {exception.ruleId}
              </h3>
              <p className="mt-2 text-sm leading-6">{rule.rationale}</p>
              <p className="mt-3 border-y border-border bg-secondary py-3 text-sm leading-6 tabular-nums">
                {formatIdr(rule.reinsuredAmount.amount)} × {rule.ratePerMille}‰
                × {rule.periodFactor} ={" "}
                {formatIdr(record.expectedPremium.amount)}
              </p>
            </section>
            <section aria-label="Review status">
              <h3 className={labelClass}>Review status</h3>
              <dl className="mt-3 grid grid-cols-2 gap-4 text-sm">
                <div>
                  <dt className="text-xs text-muted-foreground">Workflow</dt>
                  <dd className="mt-1 text-status-warning">
                    Needs review · open
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-muted-foreground">
                    Exception owner
                  </dt>
                  <dd className="mt-1">{exception.owner ?? "Unassigned"}</dd>
                </div>
                <div>
                  <dt className="text-xs text-muted-foreground">
                    Account responsibility
                  </dt>
                  <dd className="mt-1">{fixture.accounts[0].owner}</dd>
                </div>
                <div>
                  <dt className="text-xs text-muted-foreground">
                    Human review
                  </dt>
                  <dd className="mt-1">Not completed</dd>
                </div>
              </dl>
              <p className="mt-3 text-sm leading-6">
                Next action: {exception.nextAction}.
              </p>
            </section>
            <section aria-label="History and context">
              <h3 className={labelClass}>History / context</h3>
              {event && (
                <div className="mt-3 border-l border-border pl-4">
                  <p className="text-xs text-muted-foreground">
                    {formatDisplayTimestamp(event.at)} · {event.actor}
                  </p>
                  <p className="mt-1 text-sm leading-6">{event.summary}.</p>
                </div>
              )}
              <p className="mt-3 text-xs leading-5 text-muted-foreground">
                Assessment snapshot:{" "}
                {formatDisplayTimestamp(fixture.assessedAt)}. No correction or
                approval event exists in this fixture.
              </p>
            </section>
            <footer className="border-t border-border pt-4 text-xs leading-5 text-muted-foreground">
              DEMO DATA — synthetic. This view supports inspection only;
              correction, approval and release workflows are not implemented.
            </footer>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
