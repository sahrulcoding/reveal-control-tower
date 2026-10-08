"use client";
import Link from "next/link";
import type { ReactNode } from "react";
import { RefreshCw, ArrowUpRight } from "lucide-react";
import { useDemo } from "@/components/demo/demo-provider";
import { Button } from "@/components/ui/button";
import { PageHeading } from "@/components/shared/page-heading";
import type { Portfolio } from "@/lib/portfolio/contracts";
import { defaultFilters } from "@/lib/portfolio/filters";

export function PortfolioPage({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: (portfolio: Portfolio) => ReactNode;
}) {
  const {
    portfolio,
    portfolioPending,
    portfolioError,
    refreshPortfolio,
    catalogError,
    refreshCatalog,
    setFilters,
    portfolioHref,
  } = useDemo();
  return (
    <div className="mx-auto w-full max-w-[1680px] px-4 pt-7 pb-8 md:px-8">
      <PageHeading
        title={title}
        description={description}
        actions={
          <div className="flex flex-wrap gap-2">
            <Button
              variant="ghost"
              aria-label="Refresh portfolio"
              disabled={portfolioPending}
              onClick={() => void refreshPortfolio()}
            >
              <RefreshCw aria-hidden /> Refresh
            </Button>
            <Button
              variant="outline"
              render={<Link href={portfolioHref("/sources")} />}
            >
              Source inventory <ArrowUpRight aria-hidden />
            </Button>
          </div>
        }
      />
      {catalogError && (
        <div
          role="alert"
          className="mt-5 border-l-2 border-status-warning bg-status-warning-bg p-4 text-sm"
        >
          {catalogError}{" "}
          <Button variant="link" onClick={() => void refreshCatalog()}>
            Retry catalog
          </Button>
        </div>
      )}
      <div className="mt-6">
        {portfolioPending ? (
          <div
            role="status"
            className="border-y border-border bg-card p-6 text-sm text-muted-foreground"
          >
            Loading selected portfolio…
          </div>
        ) : portfolioError ? (
          <div
            role="alert"
            className="border-l-2 border-status-warning bg-status-warning-bg p-5"
          >
            <h2 className="text-lg font-medium">Portfolio unavailable</h2>
            <p className="mt-2 text-sm">{portfolioError}</p>
            <div className="mt-4 flex gap-2">
              <Button variant="outline" onClick={() => void refreshPortfolio()}>
                Retry
              </Button>
              <Button
                variant="ghost"
                onClick={() => setFilters(defaultFilters)}
              >
                Reset filters
              </Button>
            </div>
          </div>
        ) : portfolio ? (
          children(portfolio)
        ) : null}
      </div>
      <footer className="mt-8 flex flex-wrap justify-between gap-2 border-t border-border pt-4 text-xs text-muted-foreground">
        <p>
          All amounts in IDR · Calculated results from registered sandbox cycles
        </p>
        <p className="font-mono">REVEAL / RE:TRUTH</p>
      </footer>
    </div>
  );
}
