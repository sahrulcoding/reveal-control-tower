"use client";

import type { ReactNode } from "react";
import { RefreshCw, RotateCcw } from "lucide-react";
import { PageHeading } from "@/components/shared/page-heading";
import { Button } from "@/components/ui/button";
import { useAccountScope } from "@/hooks/use-account-scope";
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
  const { snapshot, pending, error, refresh, perform } = useDemo();
  const { isDemoAccountSelected } = useAccountScope();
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
              aria-label="Refresh demo snapshot"
            >
              <RefreshCw aria-hidden /> Refresh
            </Button>
            <Button
              variant="outline"
              disabled={!!pending || !snapshot || !isDemoAccountSelected}
              onClick={() =>
                void perform(
                  "/demo/reset",
                  "Reset canonical scenario; retain previous audit history in a new demo run.",
                )
              }
            >
              <RotateCcw aria-hidden /> Reset demo
            </Button>
          </div>
        }
      />
      {error && (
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
              ? "Demo engine is updating the snapshot…"
              : snapshot.notice}
          </span>
          <span className="font-mono">Functional demo</span>
        </div>
      )}
      <div className="mt-7 md:mt-8">
        {!isDemoAccountSelected ? (
          <div className="border-y border-border bg-card p-6">
            <h2 className="text-xl font-medium">
              No operational snapshot for this scope
            </h2>
            <p className="mt-3 text-sm text-muted-foreground">
              Restore the demo scope in the header to inspect this synthetic
              account.
            </p>
          </div>
        ) : snapshot ? (
          children(snapshot)
        ) : (
          <div className="border-y border-border bg-card p-6">
            <h2 className="text-lg font-medium">
              {pending
                ? "Loading the demo control engine…"
                : "Demo engine is not connected"}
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
                Retry demo connection
              </Button>
            )}
          </div>
        )}
      </div>
      <footer className="mt-8 flex flex-wrap justify-between gap-2 border-t border-border pt-4 text-xs leading-5 text-muted-foreground">
        <p>
          DEMO DATA — synthetic. Actions affect this demo session only; no real
          accounting posting.
        </p>
        <p className="font-mono">REVEAL / RE:TRUTH</p>
      </footer>
    </div>
  );
}
