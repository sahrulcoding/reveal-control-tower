"use client";
import { GuidedEntry } from "@/components/workflow/guided-entry";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { useDemo } from "@/components/demo/demo-provider";
import { GateStatus } from "@/components/demo/demo-panels";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { OverviewSection } from "@/components/overview/overview-section";
import { formatIdr } from "@/lib/demo/format";
import { PortfolioPage } from "./portfolio-page";
import { CoveragePanel, NoData } from "./portfolio-overview";

export function AccountsDirectory() {
  const { catalog, accountHref } = useDemo();
  return (
    <PortfolioPage
      title="Accounts"
      description="Choose an account and quarter to review controls, resolve issues and release statements."
    >
      {(portfolio) => (
        <div className="space-y-7">
          <GuidedEntry />
          <div className="flex flex-wrap justify-between gap-3 border-y border-border py-3 text-xs text-muted-foreground">
            <span>
              {portfolio.accounts.length} configured sandbox accounts ·{" "}
              {portfolio.coverage.observedCycles}/
              {portfolio.coverage.configuredAccounts} cycles available in{" "}
              {portfolio.period.label}
            </span>
            <span>Actual case account count: not available</span>
          </div>
          {portfolio.accounts.length ? (
            <OverviewSection
              id="accounts-directory"
              number="01"
              title="Account directory"
              aside="SYNTHETIC SANDBOX DATA"
            >
              <div className="border-y border-border bg-card">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-secondary/60">
                      {[
                        "Account / cedant",
                        "Business line / reference",
                        "Quarterly cycle",
                        "Release controls",
                        "Controlled · IDR",
                        "Workspace",
                      ].map((title, index) => (
                        <TableHead
                          key={title}
                          className={`px-4 ${index > 3 ? "text-right" : ""}`}
                        >
                          {title}
                        </TableHead>
                      ))}
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {portfolio.accounts.map((account) => {
                      const cycle = portfolio.cycles.find(
                        (c) => c.accountId === account.id,
                      );
                      return (
                        <TableRow key={account.id}>
                          <TableCell className="px-4 py-4">
                            <p className="font-semibold">
                              {
                                catalog?.cedants.find(
                                  (c) => c.id === account.cedantId,
                                )?.name
                              }
                            </p>
                            <p className="mt-1 font-mono text-[11px] text-muted-foreground">
                              {account.id}
                            </p>
                          </TableCell>
                          <TableCell className="px-4">
                            <p>
                              {
                                catalog?.businessLines.find(
                                  (b) => b.id === account.businessLineId,
                                )?.name
                              }
                            </p>
                            <p className="mt-1 text-xs text-muted-foreground">
                              {
                                catalog?.treaties.find(
                                  (t) => t.id === account.treatyId,
                                )?.name
                              }
                            </p>
                          </TableCell>
                          <TableCell className="px-4">
                            <p>{portfolio.period.label}</p>
                            <p className="mt-1 text-xs text-muted-foreground">
                              {cycle
                                ? "Synthetic cycle available"
                                : "DATA NOT AVAILABLE"}
                            </p>
                          </TableCell>
                          <TableCell className="px-4">
                            {cycle ? (
                              <>
                                <GateStatus status={cycle.releaseStatus} />
                                <p className="mt-1 text-xs text-muted-foreground tabular-nums">
                                  {cycle.releasePassed}/{cycle.releaseRequired}{" "}
                                  passed
                                </p>
                              </>
                            ) : (
                              <span className="text-xs text-slate-600">
                                Not assessed
                              </span>
                            )}
                          </TableCell>
                          <TableCell className="px-4 text-right tabular-nums">
                            {cycle
                              ? formatIdr(cycle.controlledStatement)
                              : "Unavailable"}
                          </TableCell>
                          <TableCell className="px-4 text-right">
                            <Button
                              variant="ghost"
                              size="sm"
                              aria-label={`Open ${catalog?.cedants.find((c) => c.id === account.cedantId)?.name} account`}
                              render={<Link href={accountHref(account.id)} />}
                            >
                              Open <ArrowUpRight aria-hidden />
                            </Button>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
              <details className="mt-3 text-xs text-muted-foreground">
                <summary className="cursor-pointer underline decoration-border-control underline-offset-4">
                  Account registry basis
                </summary>
                <p className="mt-2 max-w-3xl leading-5">
                  ASSUMPTION · Two TL sandbox account references exercise
                  isolation. Their mapping to the named case cedants is
                  illustrative; no original treaty or account identity was
                  imported. Each cycle has versioned deterministic inputs;
                  Bahtera Q2 2026 preserves the canonical scenario.
                </p>
              </details>
            </OverviewSection>
          ) : (
            <NoData portfolio={portfolio} />
          )}
          <CoveragePanel portfolio={portfolio} number="02" />
        </div>
      )}
    </PortfolioPage>
  );
}
