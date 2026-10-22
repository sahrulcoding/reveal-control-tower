"use client";

import { displayOperation } from "@/lib/portfolio/filters";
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
import type { Snapshot } from "@/lib/demo/contracts";
import { formatDisplayTimestamp } from "@/lib/formatting/datetime";
import { OverviewSection } from "@/components/overview/overview-section";
import { useDemo } from "./demo-provider";
export function AuditModule({ snapshot }: { snapshot: Snapshot }) {
  const { openDrawer } = useDemo();
  return (
    <OverviewSection
      id="audit-history"
      number="01"
      title="Cycle audit history"
      aside={`${snapshot.audit.length} events · newest action first`}
    >
      <div className="border-y border-border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              {[
                "Scenario time / run",
                "Action / entity",
                "Actor / marker",
                "Evidence",
              ].map((label) => (
                <TableHead key={label} className="px-4">
                  {label}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {[...snapshot.audit].reverse().map((event) => (
              <TableRow key={event.id}>
                <TableCell className="px-4 py-4">
                  <p className="text-xs tabular-nums">
                    {formatDisplayTimestamp(event.timestamp)}
                  </p>
                  <p className="mt-1 font-mono text-xs text-muted-foreground">
                    {event.runId} · #{event.sequence}
                  </p>
                </TableCell>
                <TableCell className="min-w-72 max-w-96 px-4 whitespace-normal">
                  <p className="text-sm font-medium">
                    {displayOperation(event.action)}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {event.entity}
                  </p>
                </TableCell>
                <TableCell className="px-4">
                  <p className="text-sm">{displayOperation(event.actor)}</p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {displayOperation(event.demoMarker)}
                  </p>
                </TableCell>
                <TableCell className="px-4">
                  <Button
                    variant="ghost"
                    aria-label={`Inspect audit ${event.id}`}
                    onClick={() => openDrawer({ type: "audit", id: event.id })}
                  >
                    Inspect <ArrowRight aria-hidden />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      <details className="mt-4 text-xs text-muted-foreground">
        <summary className="cursor-pointer py-2">
          Retention & timestamp basis
        </summary>
        <p className="mt-2 leading-5">
          Audit evidence is retained in PostgreSQL for this browser session. Reset preserves history in
          a new run. Event details include before/after values, reason, source
          and actual action time. Server restarts preserve saved evidence.
        </p>
      </details>
    </OverviewSection>
  );
}
