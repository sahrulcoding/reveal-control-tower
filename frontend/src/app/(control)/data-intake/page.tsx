import type { Metadata } from "next";
import { Suspense } from "react";
import { ModuleWorkspace } from "@/components/demo/module-workspace";
export const metadata: Metadata = { title: "Data Intake" };
export default function Page() {
  return (
    <Suspense
      fallback={
        <p className="p-8 text-sm text-muted-foreground">Loading demo scope…</p>
      }
    >
      <ModuleWorkspace module="intake" />
    </Suspense>
  );
}
