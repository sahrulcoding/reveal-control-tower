"use client";

import type { ReactNode } from "react";
import { RefreshCw, RotateCcw } from "lucide-react";
import { AccountLifecycle } from "@/components/workflow/account-lifecycle";
import { PageHeading } from "@/components/shared/page-heading";
import { Button } from "@/components/ui/button";
import { displayOperation } from "@/lib/portfolio/filters";
import type { Snapshot } from "@/lib/demo/contracts";
import { useDemo } from "./demo-provider";

export function DemoPage({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: (snapshot: Snapshot) => ReactNode;
}) {
  const {
    snapshot,
    pending,
    error,
    refresh,
    perform,
    cycleMissing,
    activeAccount,
    period,
    catalog,
    catalogError,
    refreshCatalog,
  } = useDemo();
  return (
    <div className="mx-auto w-full max-w-[1680px] px-4 pt-8 pb-6 md:px-8 md:pt-10">
      <PageHeading
        title={title}
        description={description}
        actions={
          <div className="flex gap-2">
            <Button
              variant="ghost"
              disabled={!!pending}
              onClick={() => void refresh()}
              aria-label="Refresh accounting cycle"
            >
              <RefreshCw aria-hidden /> Refresh
            </Button>
            <details className="cycle-tools">
              <summary>Cycle tools</summary>
              <div>
                <p className="mb-3 leading-5 text-muted-foreground">
                  Restore the fixture for this quarter. Source, audit and
                  released-version history remain retained in the session.
                </p>
                <Button
                  variant="outline"
                  disabled={!!pending || !snapshot || !activeAccount}
                  onClick={() =>
                    void perform(
                      "/demo/reset",
                      "Reset this cycle to its versioned synthetic fixture; retain imported source history and released versions in a new sandbox run.",
                    )
                  }
                >
                  <RotateCcw aria-hidden /> Reset sandbox
                </Button>
              </div>
            </details>
          </div>
        }
      />
      {error && !cycleMissing && (
        <div
          role="alert"
          className="mt-5 border-l-2 border-status-warning bg-status-warning-bg px-4 py-3 text-sm leading-6"
        >
          {error}
        </div>
      )}
      {snapshot && (
        <div
          role="status"
          aria-live="polite"
          className="mt-5 flex flex-wrap justify-between gap-2 border-y border-border py-3 text-xs leading-5 text-muted-foreground"
        >
          <span>
            {pending
              ? "Updating accounting cycle…"
              : displayOperation(snapshot.notice)}
          </span>
          <span className="font-mono">{snapshot.scope.cycleId}</span>
        </div>
      )}
      <div className="mt-7 md:mt-8">
        {!catalog ? (
          <div className="border-y border-border bg-card p-6">
            <h2 className="text-lg font-medium">
              {catalogError
                ? "Account catalog unavailable"
                : "Loading account context…"}
            </h2>
            {catalogError && (
              <Button
                variant="outline"
                className="mt-3"
                onClick={() => void refreshCatalog()}
              >
                Retry catalog
              </Button>
            )}
          </div>
        ) : !activeAccount ? (
          <div className="border-y border-border bg-card p-6">
            <h2 className="text-xl font-medium">Account not registered</h2>
            <p className="mt-3 text-sm text-muted-foreground">
              Select a configured sandbox account in the header. No original
              account identity has been inferred.
            </p>
          </div>
        ) : cycleMissing ? (
          <div className="border-y border-border bg-card p-6">
            <h2 className="text-xl font-medium">
              Data not available for {period}
            </h2>
            <p className="mt-3 text-sm text-muted-foreground">
              No accounting cycle or operational values are registered for this
              quarter. Select one of the six configured TL quarters to inspect
              its sandbox fixture.
            </p>
          </div>
        ) : snapshot ? (
          <>
            <AccountLifecycle snapshot={snapshot} />
            {children(snapshot)}
          </>
        ) : (
          <div className="border-y border-border bg-card p-6">
            <h2 className="text-lg font-medium">
              {pending
                ? "Loading accounting cycle…"
                : "Control service is not connected"}
            </h2>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              Operational values require the FastAPI snapshot. Start the
              backend, then refresh this view.
            </p>
            {!pending && (
              <Button
                className="mt-4"
                variant="outline"
                onClick={() => void refresh()}
              >
                Retry connection
              </Button>
            )}
          </div>
        )}
      </div>
      <footer className="mt-8 flex flex-wrap justify-between gap-2 border-t border-border pt-4 text-xs leading-5 text-muted-foreground">
        <p>
          Sandbox accounting cycle · Actions are isolated to this account and
          quarter; no real accounting posting.
        </p>
        <p className="font-mono">REVEAL / RE:TRUTH</p>
      </footer>
    </div>
  );
}
