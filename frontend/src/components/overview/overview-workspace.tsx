"use client";

import { useRef, useState } from "react";
import { useAccountScope } from "@/hooks/use-account-scope";
import { overviewFixture } from "@/lib/demo/overview-fixture";
import { AccountReadiness } from "./account-readiness";
import { ProcessControl } from "./process-control";
import { ExceptionCommandCenter } from "./exception-command-center";
import { FinancialControl } from "./financial-control";
import { ClaimsAttention } from "./claims-attention";
import { DecisionEvidence } from "./decision-evidence";
import { RecentActivity } from "./recent-activity";
import { ExceptionDetailSheet } from "./exception-detail-sheet";

function AccountOverview() {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const returnFocus = useRef<HTMLElement | null>(null);
  const inspect = (id: string) => {
    returnFocus.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    setSelectedId(id);
  };
  const exception =
    overviewFixture.exceptions.find((item) => item.id === selectedId) ?? null;
  return (
    <>
      <div className="space-y-9 md:space-y-10">
        <AccountReadiness fixture={overviewFixture} onInspect={inspect} />
        <ProcessControl fixture={overviewFixture} />
        <ExceptionCommandCenter fixture={overviewFixture} onInspect={inspect} />
        <FinancialControl fixture={overviewFixture} />
        <ClaimsAttention fixture={overviewFixture} />
        <DecisionEvidence fixture={overviewFixture} />
        <RecentActivity fixture={overviewFixture} />
      </div>
      <ExceptionDetailSheet
        fixture={overviewFixture}
        exception={exception}
        onClose={() => setSelectedId(null)}
        returnFocus={returnFocus}
      />
    </>
  );
}

export function OverviewWorkspace() {
  const { isDemoAccountSelected } = useAccountScope();
  if (!isDemoAccountSelected)
    return (
      <div className="border-y border-border bg-card px-5 py-8">
        <h2 className="text-xl font-medium">
          No operational snapshot for this scope
        </h2>
        <p className="mt-3 max-w-xl text-sm leading-6 text-muted-foreground">
          This demo contains one synthetic account. Restore the demo scope using
          the header to inspect its readiness and supporting evidence.
        </p>
      </div>
    );
  return <AccountOverview />;
}
