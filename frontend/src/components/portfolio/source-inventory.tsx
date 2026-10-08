"use client";
import { useState } from "react";
import { FileText, Database, X } from "lucide-react";
import { useDemo } from "@/components/demo/demo-provider";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Facts } from "@/components/demo/demo-panels";
import {
  OverviewSection,
  labelClass,
} from "@/components/overview/overview-section";
import type { SourceRecord } from "@/lib/portfolio/contracts";
import { PageHeading } from "@/components/shared/page-heading";

export function SourceInventory() {
  const { catalog, catalogError, refreshCatalog } = useDemo();
  const [selected, setSelected] = useState<SourceRecord | null>(null);
  return (
    <div className="mx-auto max-w-[1680px] px-4 pt-7 pb-8 md:px-8">
      <PageHeading
        title="Source Inventory"
        description="Verified source access at inspection · 8 October 2026"
      />
      {catalogError ? (
        <div
          role="alert"
          className="mt-5 border-l-2 border-status-warning bg-status-warning-bg p-5 text-sm"
        >
          {catalogError}
          <Button
            variant="outline"
            className="ml-3"
            onClick={() => void refreshCatalog()}
          >
            Retry
          </Button>
        </div>
      ) : !catalog ? (
        <p role="status" className="mt-6 text-sm text-muted-foreground">
          Loading source inventory…
        </p>
      ) : (
        <div className="mt-6 space-y-7">
          <div className="flex flex-wrap gap-x-6 gap-y-2 border-y border-border py-3 text-xs">
            <span>
              <strong>
                {catalog.sourceCoverage.referenceDocumentsAvailable}/
                {catalog.sourceCoverage.referenceDocuments}
              </strong>{" "}
              supplied reference PDFs accessible
            </span>
            <span>
              <strong>
                {catalog.sourceCoverage.originalGroupsAvailable}/
                {catalog.sourceCoverage.originalGroups}
              </strong>{" "}
              described original operational groups accessible
            </span>
            <span>
              <strong>{catalog.sourceCoverage.importedGroups}</strong>{" "}
              operational imports
            </span>
          </div>
          <OverviewSection
            id="source-inventory"
            number="01"
            title="Source register"
            aside="Availability ≠ operational import"
          >
            <div className="border-y border-border bg-card">
              <Table>
                <TableHeader>
                  <TableRow className="bg-secondary/60">
                    <TableHead className="px-4">Source</TableHead>
                    <TableHead>Classification</TableHead>
                    <TableHead>Byte access</TableHead>
                    <TableHead>Location</TableHead>
                    <TableHead className="px-4 text-right">Evidence</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {catalog.sources.map((source) => (
                    <TableRow key={source.id}>
                      <TableCell className="min-w-64 px-4 py-3 whitespace-normal">
                        <div className="flex items-start gap-2">
                          {source.category === "reference_document" ? (
                            <FileText
                              className="mt-0.5 size-4 shrink-0 text-slate-500"
                              aria-hidden
                            />
                          ) : (
                            <Database
                              className="mt-0.5 size-4 shrink-0 text-slate-500"
                              aria-hidden
                            />
                          )}
                          <div>
                            <p className="text-[13px] font-medium">
                              {source.name}
                            </p>
                            <p className="mt-1 text-[11px] text-muted-foreground">
                              {source.reference}
                            </p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <span
                          className={`text-[10px] font-semibold tracking-wide ${source.classification === "DATA NOT AVAILABLE" ? "text-slate-600" : source.classification === "SYNTHETIC SANDBOX DATA" ? "text-violet-800" : "text-blue-800"}`}
                        >
                          {source.classification}
                        </span>
                      </TableCell>
                      <TableCell className="text-xs">
                        {source.bytesAccessible
                          ? "Accessible at inspection"
                          : "Not available"}
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground">
                        {source.inRepository
                          ? "Versioned repository"
                          : source.bytesAccessible
                            ? "Supplied attachment"
                            : "Referenced only"}
                      </TableCell>
                      <TableCell className="px-4 text-right">
                        <Button
                          variant="ghost"
                          size="sm"
                          aria-label={`Inspect ${source.name}`}
                          onClick={() => setSelected(source)}
                        >
                          Inspect →
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </OverviewSection>
          <OverviewSection
            id="source-boundaries"
            number="02"
            title="Integrity boundary"
            aside="Phase 1"
          >
            <div className="grid gap-5 border-y border-border bg-card p-5 md:grid-cols-3">
              {[
                [
                  "CASE FACT",
                  "Two cedants, four business lines, Jan 2025–Jun 2026 and quarterly accounting are reference facts, not evidence of 48 actual statements.",
                ],
                [
                  "ASSUMPTION",
                  "Two sandbox TL accounts reuse one canonical fixture. Synthetic treaty references and rates are not original case data.",
                ],
                [
                  "DATA NOT AVAILABLE",
                  "No original operational import, complete field dictionary, age/sex rate table or historical financial series. Unsupported products remain empty.",
                ],
              ].map(([label, text]) => (
                <div key={label}>
                  <h3 className={`${labelClass} text-slate-600`}>{label}</h3>
                  <p className="mt-3 text-sm leading-6 text-muted-foreground">
                    {text}
                  </p>
                </div>
              ))}
            </div>
          </OverviewSection>
        </div>
      )}
      <Sheet
        open={!!selected}
        onOpenChange={(open) => {
          if (!open) setSelected(null);
        }}
      >
        <SheetContent
          showCloseButton={false}
          className="gap-0 overflow-y-auto shadow-none data-[side=right]:w-full data-[side=right]:sm:max-w-[620px]"
        >
          <SheetClose
            render={
              <Button
                variant="ghost"
                size="icon"
                aria-label="Close"
                className="absolute top-3 right-3 size-11"
              />
            }
          >
            <X aria-hidden />
          </SheetClose>
          <SheetHeader className="border-b border-border p-6 pr-16">
            <p className={`${labelClass} text-primary`}>
              {selected?.classification}
            </p>
            <SheetTitle className="mt-2 text-2xl">
              {selected?.name ?? "Source evidence"}
            </SheetTitle>
            <SheetDescription className="mt-2">
              Reference access and import status are tracked separately.
            </SheetDescription>
          </SheetHeader>
          {selected && (
            <div className="space-y-5 p-6">
              <Facts
                rows={[
                  ["Classification", selected.classification],
                  [
                    "Byte access",
                    selected.bytesAccessible
                      ? "Accessible at inspection"
                      : "Data not available",
                  ],
                  [
                    "Versioned repository",
                    selected.inRepository ? "Yes" : "No",
                  ],
                  [
                    "Operational import",
                    selected.imported ? "Imported data" : "Not imported",
                  ],
                  [
                    "Original file",
                    selected.fileName ?? "Original filename not available",
                  ],
                  [
                    "Pages",
                    selected.pages === null
                      ? "Unavailable"
                      : String(selected.pages),
                  ],
                ]}
              />
              <div>
                <h3 className={labelClass}>Evidence</h3>
                <p className="mt-2 text-sm leading-6">{selected.evidence}</p>
                <p className="mt-2 text-xs text-muted-foreground">
                  {selected.reference}
                </p>
              </div>
              {selected.sha256 && (
                <div>
                  <h3 className={labelClass}>Inspected file SHA-256</h3>
                  <p className="mt-2 font-mono text-xs leading-6 break-all">
                    {selected.sha256}
                  </p>
                  <p className="mt-2 text-xs text-muted-foreground">
                    {selected.sizeBytes?.toLocaleString("en-US")} bytes ·
                    supplied attachment; not bundled or offered as an
                    operational import.
                  </p>
                </div>
              )}
            </div>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}
