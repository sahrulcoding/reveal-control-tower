import type { Metadata } from "next";
import { Suspense } from "react";
import { SourceInventory } from "@/components/portfolio/source-inventory";
export const metadata: Metadata = { title: "Source Inventory" };
export default function SourcesPage() {
  return (
    <Suspense
      fallback={<p className="p-8 text-sm">Loading source inventory…</p>}
    >
      <SourceInventory />
    </Suspense>
  );
}
