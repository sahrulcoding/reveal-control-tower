"use client";

import { displayOperation } from "@/lib/portfolio/filters";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Snapshot } from "@/lib/demo/contracts";
import { formatIdr } from "@/lib/demo/format";
import { formatDisplayTimestamp } from "@/lib/formatting/datetime";
import { useDemo } from "@/components/demo/demo-provider";
import { OverviewSection, labelClass } from "./overview-section";
export function ClaimsAttention({ snapshot }: { snapshot: Snapshot }) {
  const { openDrawer } = useDemo();
  const claim = snapshot.claim;
  return (
    <OverviewSection
      id="claims-attention"
      number="05"
      title="Claims attention"
      aside="Human review · not automatic adjudication"
    >
      <div className="grid grid-cols-12 border-y border-border border-l-2 border-l-status-warning bg-card">
        <div className="col-span-12 p-5 md:p-6 lg:col-span-5">
          <p className={labelClass}>Claim · {claim.id}</p>
          <h3 className="mt-3 text-xl font-medium text-status-warning">
            {claim.signal}
          </h3>
          <p className="mt-2 text-sm leading-6">{claim.reason}</p>
          <p className="mt-3 text-sm font-medium">
            Review flag — not a fraud or rejection decision.
          </p>
          <p className="mt-4 text-[26px] font-medium tabular-nums">
            {formatIdr(claim.amount)}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Recognized reinsured claim · unchanged by demo review
          </p>
        </div>
        <div className="col-span-12 border-t border-border p-5 md:p-6 lg:col-span-7 lg:border-t-0 lg:border-l">
          <dl className="grid gap-4 text-sm sm:grid-cols-2">
            {[
              ["Review status", claim.reviewStatus],
              ["Responsible role", snapshot.responsibleRole],
              ["Evidence availability", claim.evidence.join(" · ")],
              [
                "Rule source",
                `${displayOperation(claim.ruleSource.label)} · ${claim.ruleSource.reference}`,
              ],
            ].map(([label, value]) => (
              <div key={label}>
                <dt className={labelClass}>{label}</dt>
                <dd className="mt-1.5 leading-6">{value}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-5 border-t border-border pt-3">
            <Button
              variant="link"
              className="px-0 text-sm font-normal text-foreground"
              onClick={() => openDrawer({ type: "claim" })}
            >
              {claim.reviewedAt
                ? "Inspect recorded review"
                : "Open claim detail"}{" "}
              <ArrowRight aria-hidden />
            </Button>
            {claim.reviewedAt && (
              <p className="mt-2 text-xs leading-5 text-status-success">
                Reviewed by {claim.reviewedBy} ·{" "}
                {formatDisplayTimestamp(claim.reviewedAt)}
              </p>
            )}
          </div>
        </div>
      </div>
    </OverviewSection>
  );
}
