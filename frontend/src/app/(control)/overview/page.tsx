import type { Metadata } from "next";

import { PageHeading } from "@/components/shared/page-heading";
import { SectionHeading } from "@/components/shared/section-heading";
import { Badge } from "@/components/ui/badge";
import { overviewFixture } from "@/lib/demo/overview-fixture";
import { formatDisplayDate } from "@/lib/formatting/datetime";

export const metadata: Metadata = { title: "Overview" };

const plannedControls = [
  { name: "Source intake & mapping", description: "Receive source files and establish a common accounting basis." },
  { name: "Validation & reconciliation", description: "Evaluate rules and explain financial differences." },
  { name: "Claims review & evidence", description: "Review exceptions and preserve the supporting audit trail." },
];

export default function OverviewPage() {
  const { scope, provenance } = overviewFixture;

  return (
    <div className="mx-auto w-full max-w-[1680px] px-4 pt-8 pb-6 md:px-8 md:pt-10">
      <PageHeading
        title="Overview"
        description="Technical accounting, with a clear view of the account and its control basis."
        actions={<Badge variant="outline" className="rounded-sm border-border bg-transparent px-2 py-1 text-xs font-normal text-muted-foreground">Shell preview</Badge>}
      />

      <div className="mt-9 grid grid-cols-12 gap-x-6 gap-y-9">
        <section aria-labelledby="account-readiness" className="col-span-12">
          <SectionHeading id="account-readiness" number="01" title="Account readiness" aside="Demo reference account" />
          <div className="mt-4 grid grid-cols-12 border-t-2 border-t-primary border-b border-b-border bg-card">
            <div className="col-span-12 px-5 py-6 md:px-6 lg:col-span-7 lg:border-r lg:border-border">
              <p className="text-xs tracking-[0.06em] text-muted-foreground uppercase">Account control workspace</p>
              <h3 className="mt-3 text-[26px] leading-8 font-medium tracking-tight">One account. Two control decisions.</h3>
              <p className="mt-3 max-w-lg text-sm leading-6 text-muted-foreground">
                Statement release and settlement readiness have separate evidence requirements. Their operational assessments will appear here.
              </p>
              <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 border-t border-border pt-4 text-xs text-muted-foreground">
                <span>Release controls <span className="ml-1 font-medium text-foreground">Planned</span></span>
                <span>Settlement controls <span className="ml-1 font-medium text-foreground">Planned</span></span>
              </div>
            </div>
            <div className="col-span-12 border-t border-border px-5 py-6 md:px-6 lg:col-span-5 lg:border-t-0">
              <p className="mb-3 text-xs font-medium tracking-[0.06em] uppercase">Accounting scope</p>
              <dl className="divide-y divide-border text-sm">
                {[
                  ["Account", scope.accountId],
                  ["Cedant", scope.cedantName],
                  ["Treaty", scope.treatyName],
                  ["Period / currency", `${scope.periodLabel} / ${scope.currency}`],
                  ["Data cutoff", formatDisplayDate(provenance.cutoffDate)],
                ].map(([label, value]) => (
                  <div key={label} className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)] gap-3 py-2.5">
                    <dt className="text-xs leading-5 text-muted-foreground">{label}</dt>
                    <dd className="text-right text-[13px] leading-5 font-medium tabular-nums break-words">{value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </section>

        <section aria-labelledby="process-control" className="col-span-12">
          <SectionHeading id="process-control" number="02" title="Process control" aside="Planned workspaces" />
          <div className="mt-4 grid grid-cols-12 border-y border-border">
            <div className="col-span-12 py-5 lg:col-span-4 lg:pr-8">
              <h3 className="text-lg leading-6 font-medium tracking-tight">From source to controlled output</h3>
              <p className="mt-2 max-w-sm text-sm leading-6 text-muted-foreground">A shared control basis across data operations, financial review and evidence.</p>
            </div>
            <ul className="col-span-12 divide-y divide-border lg:col-span-8 lg:border-l lg:border-border">
              {plannedControls.map((control) => (
                <li key={control.name} className="flex items-start justify-between gap-4 py-4 lg:pl-6">
                  <div>
                    <p className="text-sm font-medium">{control.name}</p>
                    <p className="mt-1 text-[13px] leading-5 text-muted-foreground">{control.description}</p>
                  </div>
                  <Badge variant="outline" className="mt-0.5 shrink-0 rounded-sm border-border px-1.5 text-xs font-normal text-muted-foreground">Planned</Badge>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </div>

      <footer className="mt-8 flex flex-wrap items-center justify-between gap-2 text-xs leading-5 text-muted-foreground">
        <p>Synthetic reference only. Operational panels are not implemented in this preview.</p>
        <p className="font-mono">REVEAL / RE:TRUTH</p>
      </footer>
    </div>
  );
}
