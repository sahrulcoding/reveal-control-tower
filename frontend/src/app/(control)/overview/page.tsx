import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHeading } from "@/components/shared/page-heading";
import { OverviewWorkspace } from "@/components/overview/overview-workspace";

export const metadata: Metadata = { title: "Overview" };

export default function OverviewPage() {
  return (
    <div className="mx-auto w-full max-w-[1680px] px-4 pt-8 pb-6 md:px-8 md:pt-10">
      <PageHeading
        title="Overview"
        description="One account. Clear blockers, financial consequences and evidence for your next decision."
      />
      <div className="mt-7 md:mt-8">
        <Suspense
          fallback={
            <p className="py-6 text-sm text-muted-foreground">
              Loading account scope…
            </p>
          }
        >
          <OverviewWorkspace />
        </Suspense>
      </div>
      <footer className="mt-8 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-4 text-xs leading-5 text-muted-foreground">
        <p>
          DEMO DATA — synthetic. Read-only control view; no approval, release or
          settlement execution.
        </p>
        <p className="font-mono">REVEAL / RE:TRUTH</p>
      </footer>
    </div>
  );
}
