"use client";
import { useEffect, useState } from "react";
import type { Snapshot } from "@/lib/demo/contracts";
import type { ImportHistory } from "@/lib/operations/contracts";
import { useDemo } from "./demo-provider";
import { OverviewSection } from "@/components/overview/overview-section";
import { ValidationQueue } from "./demo-panels";
import {
  Table,
  TableHeader,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
} from "@/components/ui/table";
export function QualityModule({ snapshot }: { snapshot: Snapshot }) {
  const { requestCycle } = useDemo();
  const [history, setHistory] = useState<ImportHistory | null>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    let current = true;
    void requestCycle<ImportHistory>("/imports")
      .then((h) => {
        if (current) {
          setHistory(h);
          setError(null);
        }
      })
      .catch((e) => {
        if (current)
          setError(
            e instanceof Error ? e.message : "Quality history unavailable.",
          );
      });
    return () => {
      current = false;
    };
  }, [requestCycle, snapshot.revision]);
  const q = snapshot.quality;
  const latest = history?.previews.at(-1);
  return (
    <div className="space-y-7">
      <OverviewSection
        id="quality-basis"
        number="01"
        title="Quality coverage"
        aside="Implemented rules only"
      >
        <div className="grid gap-3 sm:grid-cols-3">
          {[
            [
              "Mapped operational records",
              `${q.mappedRecords}/${q.includedRecords}`,
              "Premium + claim · supported subset",
            ],
            [
              "Premium validation",
              `${q.validationPassed}/${q.validationEvaluated}`,
              "Rules passed / evaluated",
            ],
            [
              "Release source completeness",
              `${q.releaseSourcesAvailable}/${q.releaseSourcesRequired}`,
              "Bank is assessed separately for settlement",
            ],
          ].map(([l, v, n]) => (
            <div className="ops-summary" key={l}>
              <p className="ops-label">{l}</p>
              <strong>{v}</strong>
              <span>{n}</span>
            </div>
          ))}
        </div>
      </OverviewSection>
      <OverviewSection
        id="mapping-quality"
        number="02"
        title="Import quality diagnostics"
        aside="CSV parser / canonical subset"
      >
        {error && (
          <p role="alert" className="text-sm text-status-warning">
            {error}
          </p>
        )}
        <div className="ops-panel p-5">
          {latest ? (
            <>
              <h3 className="font-semibold">
                {latest.fileName} · {latest.state}
              </h3>
              <p className="mt-1 text-xs text-muted-foreground">
                Preview diagnostics; only accepted files enter financial
                calculations. Rate authority is unverified.
              </p>
              <div className="my-4 grid grid-cols-2 gap-3 md:grid-cols-4">
                {[
                  [
                    "Required fields",
                    `${latest.mappedRequired}/${latest.requiredFields}`,
                  ],
                  [
                    "Valid / rejected",
                    `${latest.acceptedRows} / ${latest.rejectedRows} of ${latest.totalRows}`,
                  ],
                  ["Duplicate rows", `${latest.duplicates}`],
                  [
                    "Missing / invalid",
                    `${latest.missingValues} / ${latest.invalidFormats}`,
                  ],
                ].map(([l, v]) => (
                  <div key={l} className="rounded-md bg-secondary p-3">
                    <p className="text-xs text-muted-foreground">{l}</p>
                    <p className="mt-2 font-semibold tabular-nums">{v}</p>
                  </div>
                ))}
              </div>
              <details className="text-xs">
                <summary className="cursor-pointer py-2">
                  Field coverage and row errors
                </summary>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Canonical field</TableHead>
                      <TableHead>Source column</TableHead>
                      <TableHead>Requirement</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {latest.fields.map((f) => (
                      <TableRow key={f.id}>
                        <TableCell>{f.label}</TableCell>
                        <TableCell>
                          {latest.mapping[f.id] ?? "Not mapped"}
                        </TableCell>
                        <TableCell>
                          {f.required ? "Required" : "Optional"}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
                {latest.errors.map((e, i) => (
                  <p key={i} className="mt-2 text-status-danger">
                    {e.row ? `Row ${e.row}` : "Mapping"} · {e.field}:{" "}
                    {e.message}
                  </p>
                ))}
              </details>
            </>
          ) : (
            <>
              <h3 className="font-semibold">No active CSV preview</h3>
              <p className="mt-2 text-sm text-muted-foreground">
                Current accepted inputs provide all 6 required premium fields.
                Preview diagnostics expire after 15 minutes; accepted source
                metadata remains available below.
              </p>
              <p className="mt-3 text-xs text-muted-foreground">
                Pilot dictionary: 6 required / 2 optional fields. Full 106-field
                schema: DATA NOT AVAILABLE.
              </p>
            </>
          )}
        </div>
      </OverviewSection>
      {history && history.accepted.length > 0 && (
        <section className="ops-panel p-5">
          <h2 className="text-sm font-semibold">Retained import summaries</h2>
          {history.accepted.map((a) => (
            <div
              key={String(a.id)}
              className="mt-3 flex flex-wrap justify-between gap-2 border-t border-border pt-3 text-xs"
            >
              <strong>{String(a.file_name)}</strong>
              <span>
                {String(a.mapped_required)}/{String(a.required_fields)} required
                fields · {String(a.accepted_rows)}/{String(a.total_rows)}{" "}
                accepted rows · {a.active ? "Active" : "Retained"} · r
                {String(a.revision)}
              </span>
            </div>
          ))}
        </section>
      )}
      <OverviewSection
        id="quality-sources"
        number="03"
        title="Source-by-source coverage"
      >
        <div className="ops-panel">
          <Table>
            <TableHeader>
              <TableRow>
                {[
                  "Source",
                  "Classification",
                  "Rows",
                  "Mapping / availability",
                ].map((l) => (
                  <TableHead key={l}>{l}</TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {snapshot.sources.map((s) => (
                <TableRow key={s.id}>
                  <TableCell>{s.name}</TableCell>
                  <TableCell className="text-xs">{s.classification}</TableCell>
                  <TableCell>{s.recordCount}</TableCell>
                  <TableCell>
                    {s.available
                      ? s.mappingStatus.replaceAll("_", " ")
                      : "Not available"}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </OverviewSection>
      <OverviewSection
        id="quality-results"
        number="04"
        title="Record evidence"
        aside={`${snapshot.blockingCount}/${snapshot.records.length} premium records blocking`}
      >
        <ValidationQueue results={snapshot.validation} />
      </OverviewSection>
    </div>
  );
}
