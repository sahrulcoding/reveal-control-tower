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
import { formatIdr } from "@/lib/demo/format";
import { useDemo } from "@/components/demo/demo-provider";
import { OverviewSection, labelClass } from "./overview-section";
export function FinancialControl({
  snapshot,
  number = "04",
}: {
  snapshot: Snapshot;
  number?: string;
}) {
  const { openDrawer } = useDemo();
  const f = snapshot.financial;
  const bridge = [
    [
      "Premium correction",
      f.premiumCorrection,
      "Source basis → expected basis",
      "premium",
    ],
    [
      "Commission dependency",
      f.commissionEffect,
      `${f.commissionRate} of standard risk premium`,
      "commission",
    ],
    [
      "Net statement impact",
      f.netAdjustment,
      "Original draft → expected statement",
      "statement",
    ],
  ];
  const rows = [
    ["Premium", f.sourcePremium, f.controlledPremium, f.expectedPremium],
    [
      "Commission deduction",
      f.sourceCommission,
      f.controlledCommission,
      f.expectedCommission,
    ],
    ["Recognized claim deduction", f.claim, f.claim, f.claim],
    [
      "Net statement",
      f.draftStatement,
      f.controlledStatement,
      f.expectedStatement,
    ],
  ];
  return (
    <OverviewSection
      id="financial-control"
      number={number}
      title="Financial control"
      aside="CALCULATED RESULT · FastAPI"
    >
      <div className="grid grid-cols-1 border-y border-border bg-card md:grid-cols-3">
        {bridge.map(([label, amount, note, id], index) => (
          <div
            key={id}
            className={`p-5 md:p-6 ${index === 2 ? "bg-secondary" : ""} ${index ? "border-t border-border md:border-t-0 md:border-l" : ""}`}
          >
            <div className="flex items-center justify-between gap-3">
              <p className={labelClass}>{label}</p>
              {index < 2 && (
                <ArrowRight
                  aria-hidden
                  className="size-4 text-muted-foreground"
                />
              )}
            </div>
            <p
              className={`mt-4 font-medium tracking-tight tabular-nums ${index === 2 ? "text-[30px]" : "text-[26px]"}`}
            >
              {formatIdr(amount, true)}
            </p>
            <p className="mt-2 text-xs leading-5 text-muted-foreground">
              {note}
            </p>
            <Button
              variant="link"
              className="mt-3 px-0 text-xs font-normal text-foreground"
              onClick={() => openDrawer({ type: "calculation", id })}
            >
              Show calculation <ArrowRight aria-hidden />
            </Button>
          </div>
        ))}
      </div>
      <p className="my-4 max-w-3xl text-sm leading-6 text-muted-foreground">
        A premium correction does not flow 1:1 into the statement: commission
        changes with the premium basis. Current controlled values update after
        a controlled correction; expected values are the rule-calculated target.
      </p>
      <div className="border-y border-border">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              {[
                "Statement basis",
                "Original / draft",
                "Current controlled",
                "Expected basis",
              ].map((label, i) => (
                <TableHead
                  key={label}
                  className={`px-4 ${i ? "text-right" : ""}`}
                >
                  {label}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map(([label, source, current, expected], i) => (
              <TableRow
                key={label}
                className={
                  i === 3
                    ? "bg-secondary font-semibold hover:bg-secondary"
                    : "hover:bg-transparent"
                }
              >
                <TableCell className="px-4 py-3">{label}</TableCell>
                <TableCell className="px-4 text-right tabular-nums">
                  {formatIdr(source)}
                </TableCell>
                <TableCell className="px-4 text-right tabular-nums">
                  {formatIdr(current)}
                </TableCell>
                <TableCell className="px-4 text-right tabular-nums">
                  {formatIdr(expected)}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      <p className="mt-3 text-xs leading-5 text-muted-foreground">
        {f.statementBasis} Release status:{" "}
        {snapshot.release.status.replaceAll("_", " ")}. No real accounting
        posting or cash execution.
      </p>
    </OverviewSection>
  );
}
