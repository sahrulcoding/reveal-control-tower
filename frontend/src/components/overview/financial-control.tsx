import { ArrowRight } from "lucide-react";
import {
  Table,
  TableHeader,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
} from "@/components/ui/table";
import type { OverviewFixture } from "@/lib/demo/types";
import { formatIdr, summarizeOverview } from "@/lib/demo/overview-summary";
import { OverviewSection, labelClass } from "./overview-section";

export function FinancialControl({ fixture }: { fixture: OverviewFixture }) {
  const s = summarizeOverview(fixture);
  const bridge = [
    ["Premium correction", s.premiumDelta, "Source basis → expected basis"],
    [
      "Commission dependency",
      s.commissionEffect,
      `${fixture.financialBasis.commissionBasisPoints / 100}% of the premium basis`,
    ],
    ["Net statement impact", s.netDelta, "Expected adjustment · not released"],
  ] as const;
  const rows = [
    ["Premium", s.sourcePremium, s.expectedPremium, s.premiumDelta],
    [
      "Commission deduction",
      s.sourceCommission,
      s.expectedCommission,
      s.commissionEffect,
    ],
    ["Recognized claim deduction", s.claim, s.claim, BigInt(0)],
    ["Net statement", s.draftNet, s.expectedNet, s.netDelta],
  ] as const;
  return (
    <OverviewSection
      id="financial-control"
      number="04"
      title="Financial control"
      aside="Expected correction · approval pending"
    >
      <div className="grid grid-cols-1 border-y border-border bg-card md:grid-cols-3">
        {bridge.map(([label, amount, note], index) => (
          <div
            key={label}
            className={`p-5 md:p-6 ${index === 2 ? "bg-secondary" : ""} ${index > 0 ? "border-t border-border md:border-t-0 md:border-l" : ""}`}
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
          </div>
        ))}
      </div>
      <p className="my-4 max-w-3xl text-sm leading-6 text-muted-foreground">
        A premium correction does not flow 1:1 into the net statement:
        commission changes with the premium basis. This is an expected
        accounting adjustment, not received cash or approved settlement.
      </p>
      <div className="border-y border-border">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead className="px-4">Statement basis</TableHead>
              <TableHead className="px-4 text-right">Source / draft</TableHead>
              <TableHead className="px-4 text-right">
                Expected controlled*
              </TableHead>
              <TableHead className="px-4 text-right">Net effect</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map(([label, source, expected, effect], i) => (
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
                  {formatIdr(expected)}
                </TableCell>
                <TableCell className="px-4 text-right tabular-nums">
                  {formatIdr(effect, true)}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      <p className="mt-3 text-xs leading-5 text-muted-foreground">
        *Expected if the premium correction is accepted and required controls
        pass. Original values are retained; no approved or released statement
        exists.
      </p>
    </OverviewSection>
  );
}
