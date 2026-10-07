import type { Metadata } from "next";
import { Suspense } from "react";
import { OverviewWorkspace } from "@/components/overview/overview-workspace";
export const metadata: Metadata = { title: "Overview" };
export default function OverviewPage() {
  return (
    <Suspense
      fallback={
        <p className="p-8 text-sm text-muted-foreground">
          Loading account scope…
        </p>
      }
    >
      <OverviewWorkspace />
    </Suspense>
  );
}
