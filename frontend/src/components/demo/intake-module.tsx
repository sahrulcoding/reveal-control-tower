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
import { GateStatus, Facts } from "./demo-panels";
export function IntakeModule({ snapshot }: { snapshot: Snapshot }) {
  const { openDrawer } = useDemo();
  return (
    <div className="space-y-9">
      <OverviewSection
        id="source-manifest"
        number="01"
        title="Source manifest"
        aside={snapshot.provenance.sourceSummary}
      >
        <div className="border-y border-border bg-card">
          <Table>
            <TableHeader>
              <TableRow>
                {[
                  "Source",
                  "Availability",
                  "Required for",
                  "Mapping / records",
                  "Inspect",
                ].map((label) => (
                  <TableHead key={label} className="px-4">
                    {label}
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {snapshot.sources.map((source) => (
                <TableRow key={source.id}>
                  <TableCell className="px-4 py-4">
                    <p className="font-medium">{source.name}</p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {source.kind} · synthetic
                    </p>
                  </TableCell>
                  <TableCell className="px-4">
                    <GateStatus
                      status={source.available ? "passed" : "not_started"}
                    />
                    <p className="mt-1 text-xs text-muted-foreground">
                      {formatDisplayTimestamp(source.availableAt)}
                    </p>
                  </TableCell>
                  <TableCell className="px-4 capitalize">
                    {source.requiredFor}
                  </TableCell>
                  <TableCell className="px-4">
                    <p>{source.mappingStatus.replaceAll("_", " ")}</p>
                    <p className="mt-1 text-xs tabular-nums text-muted-foreground">
                      {source.recordCount} synthetic records
                    </p>
                  </TableCell>
                  <TableCell className="px-4">
                    <Button
                      variant="ghost"
                      aria-label={`Inspect source ${source.id}`}
                      onClick={() =>
                        openDrawer({ type: "source", id: source.id })
                      }
                    >
                      Inspect <ArrowRight aria-hidden />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
        <p className="mt-3 text-sm leading-6 text-muted-foreground">
          Release uses the premium, claim and statement sources. Future bank
          evidence is required for settlement. No file upload or original-file
          parsing is implemented.
        </p>
      </OverviewSection>
      <OverviewSection
        id="intake-provenance"
        number="02"
        title="Snapshot provenance"
      >
        <Facts
          rows={[
            ["Run", snapshot.provenance.runId],
            [
              "Scenario clock",
              formatDisplayTimestamp(snapshot.provenance.demoClock),
            ],
            ["Account cutoff", snapshot.provenance.cutoffDate],
            ["Account", snapshot.scope.accountId],
            ["Data origin", snapshot.provenance.label],
          ]}
        />
      </OverviewSection>
    </div>
  );
}
