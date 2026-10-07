import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableHeader,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
} from "@/components/ui/table";
import type { OverviewFixture } from "@/lib/demo/types";
import { formatIdr } from "@/lib/demo/overview-summary";
import { OverviewSection } from "./overview-section";
import { StatusBadge } from "@/components/shared/status-badge";

export function ExceptionCommandCenter({
  fixture,
  onInspect,
}: {
  fixture: OverviewFixture;
  onInspect: (id: string) => void;
}) {
  return (
    <OverviewSection
      id="exception-command-center"
      number="03"
      title="Exception command center"
      aside={`${fixture.openIssueCount} open issue · ${fixture.distinctRecordsAffected} affected record`}
    >
      <div className="border-y border-border bg-card">
        <Table>
          <TableHeader>
            <TableRow className="bg-secondary/60 hover:bg-secondary/60">
              {[
                "Priority",
                "Record / issue",
                "Financial impact",
                "Owner / age",
                "Workflow",
                "Action",
              ].map((label) => (
                <TableHead key={label} className="h-11 px-4 text-xs">
                  {label}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {fixture.exceptions.map((item) => (
              <TableRow key={item.id} className="hover:bg-secondary/40">
                <TableCell className="px-4 py-5">
                  <StatusBadge
                    tone={item.severity === "blocking" ? "danger" : "warning"}
                  >
                    {item.severity === "blocking" ? "Critical" : item.severity}
                  </StatusBadge>
                  <p className="mt-2 text-xs text-muted-foreground">
                    {item.releaseBlocking ? "Release blocker" : "Review flag"}
                  </p>
                </TableCell>
                <TableCell className="min-w-60 max-w-80 px-4 whitespace-normal">
                  <p className="font-mono text-xs font-medium">
                    {item.recordId}
                  </p>
                  <p className="mt-1 text-sm leading-5 font-medium">
                    Premium calculation mismatch
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {item.id} · {item.origin}
                  </p>
                </TableCell>
                <TableCell className="px-4">
                  <p className="font-medium tabular-nums">
                    {item.financialBasis
                      ? formatIdr(item.financialBasis.amount, true)
                      : "Not assessed"}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Gross premium difference
                  </p>
                </TableCell>
                <TableCell className="px-4">
                  <p>{item.owner ?? "Unassigned"}</p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {item.ageLabel}
                  </p>
                </TableCell>
                <TableCell className="px-4">
                  <span className="text-sm text-status-warning">
                    {item.workflowState === "open"
                      ? "Needs review"
                      : item.workflowState.replaceAll("_", " ")}
                  </span>
                </TableCell>
                <TableCell className="px-4">
                  <Button
                    variant="ghost"
                    onClick={() => onInspect(item.id)}
                    aria-label={`Inspect exception ${item.id}`}
                    className="text-foreground"
                  >
                    Inspect <ArrowRight aria-hidden />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      <p className="mt-3 text-xs leading-5 text-muted-foreground">
        Next action: {fixture.exceptions[0].nextAction}. Exception assignment
        remains open; the account is under {fixture.accounts[0].owner}{" "}
        responsibility.
      </p>
    </OverviewSection>
  );
}
