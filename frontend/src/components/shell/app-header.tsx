"use client";
import { BrandLogo } from "@/components/shared/brand-lockup";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { useDemo } from "@/components/demo/demo-provider";
import { PortfolioFiltersBar } from "@/components/portfolio/portfolio-filters";
import { SidebarTrigger } from "@/components/ui/sidebar";

export function AppHeader() {
  const router = useRouter();
  const {
    catalog,
    filters,
    setFilters,
    isAccountView,
    activeAccountId,
    activeAccount,
    accountHref,
    portfolioHref,
    view,
  } = useDemo();
  return (
    <header className="sticky top-0 z-20 border-b border-border bg-card">
      <div className="mx-auto flex min-h-[88px] w-full max-w-[1680px] flex-wrap items-center gap-x-5 gap-y-3 px-4 py-3 md:px-8">
        <div className="flex items-center gap-3">
          <SidebarTrigger
            className="size-8 shrink-0 rounded-sm text-muted-foreground"
            aria-label="Toggle sidebar"
          />
          <BrandLogo compact />
          <div className="border-l border-border pl-3">
            <p className="text-xs font-semibold tracking-[0.1em] uppercase">
              REVEAL
            </p>
            <p className="mt-1 max-w-[180px] text-[11px] leading-4 text-muted-foreground">
              Technical Accounting Control Tower
            </p>
          </div>
          <span className="ml-1 border border-border bg-secondary px-2 py-1 text-[10px] font-semibold tracking-[0.08em] text-muted-foreground">
            SANDBOX
          </span>
        </div>
        <div className="ml-auto max-w-full min-w-0">
          {isAccountView ? (
            <div className="flex flex-wrap items-center gap-4">
              <Link
                className="inline-flex min-h-8 items-center gap-1 text-xs text-muted-foreground hover:text-primary"
                href={portfolioHref()}
              >
                <ArrowLeft className="size-3.5" aria-hidden /> Portfolio
              </Link>
              <label className="grid gap-1 text-[10px] tracking-wide text-muted-foreground uppercase">
                Account
                <select
                  aria-label="Account workspace"
                  value={activeAccountId ?? ""}
                  onChange={(event) =>
                    router.push(accountHref(event.target.value, view))
                  }
                  className="reveal-scope-select h-8 max-w-[240px] border-b border-border bg-transparent text-[13px] font-medium tracking-normal text-foreground normal-case"
                >
                  {!activeAccount && (
                    <option value={activeAccountId ?? ""}>
                      Unknown account
                    </option>
                  )}
                  {catalog?.accounts.map((account) => (
                    <option key={account.id} value={account.id}>
                      {
                        catalog.cedants.find((c) => c.id === account.cedantId)
                          ?.name
                      }{" "}
                      ·{" "}
                      {catalog.businessLines.find(
                        (b) => b.id === account.businessLineId,
                      )?.name ?? account.label}
                    </option>
                  ))}
                </select>
              </label>
              <label className="grid gap-1 text-[10px] tracking-wide text-muted-foreground uppercase">
                Quarter
                <select
                  aria-label="Quarter"
                  value={filters.period}
                  onChange={(event) =>
                    setFilters({ ...filters, period: event.target.value })
                  }
                  className="reveal-scope-select h-8 border-b border-border bg-transparent text-[13px] font-medium tracking-normal text-foreground normal-case"
                >
                  {catalog?.periods.map((period) => (
                    <option key={period.id} value={period.id}>
                      {period.label}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          ) : (
            <PortfolioFiltersBar />
          )}
        </div>
      </div>
    </header>
  );
}
