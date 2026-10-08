import type { Metadata } from "next";
import { Suspense } from "react";
import { AccountsDirectory } from "@/components/portfolio/accounts-directory";
export const metadata: Metadata = { title: "Accounts" };
export default function AccountsPage() {
  return (
    <Suspense fallback={<p className="p-8 text-sm">Loading accounts…</p>}>
      <AccountsDirectory />
    </Suspense>
  );
}
