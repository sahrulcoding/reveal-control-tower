"use client";
import Link from "next/link";
import { ArrowRight, Play } from "lucide-react";
import { useDemo } from "@/components/demo/demo-provider";
import { Button } from "@/components/ui/button";

export function GuidedEntry() {
  const { portfolioHref } = useDemo();
  return (
    <section aria-label="Getting started" className="guided-entry">
      <div>
        <p className="ops-label">Your operating path</p>
        <p className="mt-2 text-sm font-medium">
          Monitor the portfolio. Prioritize work. Resolve the account.
        </p>
        <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          <Link href={portfolioHref("/overview")} className="ops-link">
            Overview
          </Link>
          <ArrowRight className="size-3" aria-hidden />
          <Link href={portfolioHref("/my-work")} className="ops-link">
            My Work
          </Link>
          <ArrowRight className="size-3" aria-hidden />
          <Link href={portfolioHref("/accounts")} className="ops-link">
            Account workspace
          </Link>
        </div>
      </div>
      <div className="grid gap-2">
        <Button
          variant="outline"
          render={
            <Link href="/accounts/DEMO-ACCT-01?cedant=bahtera&businessLine=term-life&treaty=all&period=2026-Q2&view=overview&guided=1" />
          }
        >
          <Play aria-hidden />
          Start Guided Demo
        </Button>
        <details className="max-w-sm text-xs text-muted-foreground">
          <summary className="cursor-pointer py-1">What this opens</summary>
          <p className="mt-2 leading-5">
            Bahtera Life · Term Life · Q2 2026. Follow the recommended action
            from premium review to statement release and settlement. Uses the
            existing session state; no automatic actions or reset. All fixture
            data is synthetic.
          </p>
        </details>
      </div>
    </section>
  );
}
