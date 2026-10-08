import type { Metadata } from "next";
import { Suspense } from "react";
import { AccountWorkspace } from "@/components/portfolio/account-workspace";
export const metadata: Metadata = { title: "Account Workspace" };
export default function AccountPage() {
  return (
    <Suspense fallback={<p className="p-8 text-sm">Loading account cycle…</p>}>
      <AccountWorkspace />
    </Suspense>
  );
}
