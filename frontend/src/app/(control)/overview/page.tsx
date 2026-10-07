import type { Metadata } from "next";

import { PageHeading } from "@/components/shared/page-heading";
import { overviewFixture } from "@/lib/demo/overview-fixture";

export const metadata: Metadata = {
  title: "Overview",
};

export default function OverviewPage() {
  const { scope, provenance } = overviewFixture;

  return (
    <div className="mx-auto w-full max-w-[1680px] px-3 py-6 md:px-6">
      <PageHeading
        title="Overview"
        description="What is blocking account readiness for the selected cedant, treaty, period, and currency?"
      />
      <section className="mt-8 max-w-2xl rounded-lg border border-border bg-card p-5">
        <p className="text-sm font-medium">Control Tower workspace</p>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          Operational panels for this account arrive in the next implementation
          pass. This route is the Control Tower shell for{" "}
          <span className="text-foreground">{scope.accountId}</span>, using{" "}
          <span className="text-foreground">{provenance.label}</span> only.
          Backend connectivity in the sidebar is not a statement of data or
          release readiness.
        </p>
      </section>
    </div>
  );
}
