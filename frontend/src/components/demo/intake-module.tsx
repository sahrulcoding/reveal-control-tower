"use client";
import { useEffect, useState } from "react";
import { Upload, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableHeader,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
} from "@/components/ui/table";
import type { Snapshot } from "@/lib/demo/contracts";
import type { ImportPreview, ImportHistory } from "@/lib/operations/contracts";
import { formatIdr } from "@/lib/demo/format";
import { OverviewSection } from "@/components/overview/overview-section";
import { useDemo } from "./demo-provider";
export function IntakeModule({ snapshot }: { snapshot: Snapshot }) {
  const { requestCycle, perform, pending } = useDemo();
  const [preview, setPreview] = useState<ImportPreview | null>(null);
  const [history, setHistory] = useState<ImportHistory | null>(null);
  const [mapping, setMapping] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  const [reason, setReason] = useState("");
  useEffect(() => {
    let current = true;
    void requestCycle<ImportHistory>("/imports")
      .then((value) => {
        if (current) setHistory(value);
      })
      .catch(() => {});
    return () => {
      current = false;
    };
  }, [requestCycle, snapshot.revision]);
  async function upload(file: File | undefined) {
    if (!file) return;
    setError(null);
    setConfirmed(false);
    setPreview(null);
    setBusy(true);
    try {
      if (!file.name.toLowerCase().endsWith(".csv"))
        throw new Error(
          "CSV UTF-8 only. Export spreadsheets as plain values; XLSX and macros are not supported.",
        );
      if (file.size > 1048576)
        throw new Error("File exceeds the 1 MiB pilot limit.");
      const bytes = new Uint8Array(await file.arrayBuffer());
      let raw = "";
      for (const byte of bytes) raw += String.fromCharCode(byte);
      const value = await requestCycle<ImportPreview>("/imports/preview", {
        fileName: file.name,
        mediaType: file.type || "text/csv",
        contentBase64: btoa(raw),
      });
      setPreview(value);
      setMapping(value.mapping);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unable to preview file.");
    } finally {
      setBusy(false);
    }
  }
  async function remap() {
    if (!preview) return;
    setBusy(true);
    setConfirmed(false);
    setError(null);
    try {
      setPreview(
        await requestCycle<ImportPreview>(`/imports/${preview.id}/mapping`, {
          mapping: Object.fromEntries(
            Object.entries(mapping).filter(([, v]) => v),
          ),
        }),
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : "Mapping rejected.");
    } finally {
      setBusy(false);
    }
  }
  async function accept() {
    if (!preview || !confirmed || !preview.canCommit) return;
    if (await perform(`/imports/${preview.id}/commit`, reason)) {
      setPreview({ ...preview, state: "accepted", canCommit: false });
      setConfirmed(false);
    }
  }
  const frozen = snapshot.release.status === "released";
  return (
    <div className="space-y-7">
      <OverviewSection
        id="controlled-intake"
        number="01"
        title="Controlled source intake"
        aside={`${snapshot.scope.cycleId} · revision ${snapshot.revision}`}
      >
        <div className="ops-panel p-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h3 className="font-semibold">
                Import Term Life premium records
              </h3>
              <p className="mt-1 text-xs text-muted-foreground">
                CSV UTF-8 · 1 MiB · 500 rows · 6 required fields + age / sex
              </p>
            </div>
            <label className="flex min-h-11 cursor-pointer focus-within:outline-2 focus-within:outline-primary items-center gap-2 rounded-md border border-border-control bg-card px-4 text-sm font-medium">
              <Upload className="size-4" aria-hidden />
              {busy ? "Processing…" : "Choose CSV"}
              <input
                aria-label="Upload premium CSV"
                className="sr-only"
                type="file"
                accept=".csv,text/csv"
                disabled={busy || !!pending || frozen}
                onChange={(e) => {
                  void upload(e.target.files?.[0]);
                  e.target.value = "";
                }}
              />
            </label>
          </div>
          {frozen && (
            <p
              role="status"
              className="mt-4 rounded-md bg-status-warning-bg p-3 text-sm"
            >
              Released statement is frozen. Reset creates a new sandbox run and
              retains prior versions.
            </p>
          )}
          <details className="mt-4 text-xs text-muted-foreground">
            <summary className="cursor-pointer py-2 font-medium">
              Schema, persistence and provenance
            </summary>
            <p className="mt-2 leading-6">
              Required: policy_id, standard_premium, extra_premium,
              reinsured_amount, rate_per_mille, period_factor. Optional: age,
              sex. Whole IDR; supplied rates need external verification.
              Acceptance replaces premium inputs and clears dependent reviews.
              Claims and bank fixtures remain synthetic. Upload synthetic demo data only.
              Accepted inputs persist across server restarts; unaccepted previews expire after 15 minutes. Annexes A–G and the complete
              106-field dictionary are unavailable.
            </p>
          </details>
        </div>
        {error && (
          <p
            role="alert"
            className="mt-3 rounded-md bg-status-danger-bg p-3 text-sm text-status-danger"
          >
            {error} Choose a corrected CSV to retry.
          </p>
        )}
      </OverviewSection>
      {preview && (
        <OverviewSection
          id="import-preview"
          number="02"
          title={
            preview.state === "accepted"
              ? "Accepted source"
              : "Preview & mapping"
          }
          aside={`${preview.totalRows} source rows · ${preview.classification}`}
        >
          <div className="ops-panel p-5">
            <div className="flex flex-wrap justify-between gap-3">
              <div>
                <h3 className="font-semibold">{preview.fileName}</h3>
                <p className="mt-1 text-xs text-muted-foreground">
                  {preview.sizeBytes.toLocaleString()} bytes ·{" "}
                  {preview.schemaVersion} · base revision {preview.baseRevision}
                </p>
              </div>
              <span className="text-xs font-medium text-violet-800">
                {preview.state.toUpperCase()}
              </span>
            </div>
            <p className="mt-3 break-all font-mono text-[10px] text-muted-foreground">
              SHA-256 {preview.sha256}
            </p>
            <div className="my-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              {preview.fields.map((field) => (
                <label
                  key={field.id}
                  className="grid gap-1 text-xs font-medium"
                >
                  {field.label}
                  {field.required ? " *" : ""}
                  <select
                    aria-label={`Map ${field.id}`}
                    disabled={preview.state === "accepted" || busy}
                    value={mapping[field.id] ?? ""}
                    onChange={(e) =>
                      setMapping({ ...mapping, [field.id]: e.target.value })
                    }
                    className="ops-select"
                  >
                    <option value="">Not mapped</option>
                    {preview.headers.map((header) => (
                      <option key={header}>{header}</option>
                    ))}
                  </select>
                  <span className="font-normal text-muted-foreground">
                    {field.constraint}
                  </span>
                </label>
              ))}
            </div>
            {preview.state !== "accepted" && (
              <Button
                variant="outline"
                disabled={busy || !!pending}
                onClick={() => void remap()}
              >
                Validate mapping
              </Button>
            )}
            <div className="my-5 grid grid-cols-2 gap-3 md:grid-cols-4">
              {[
                [
                  "Required mapping",
                  `${preview.mappedRequired}/${preview.requiredFields}`,
                ],
                ["Valid rows", `${preview.acceptedRows}/${preview.totalRows}`],
                [
                  "Rejected rows",
                  `${preview.rejectedRows}/${preview.totalRows}`,
                ],
                ["Expected premium", formatIdr(preview.expectedPremium)],
              ].map(([label, value]) => (
                <div key={label} className="rounded-md bg-secondary p-3">
                  <p className="text-[11px] text-muted-foreground">{label}</p>
                  <p className="mt-1 font-semibold tabular-nums">{value}</p>
                </div>
              ))}
            </div>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Source row</TableHead>
                  {preview.headers.map((h) => (
                    <TableHead key={h}>{h}</TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {preview.previewRows.map((row, i) => (
                  <TableRow key={i}>
                    <TableCell>{i + 2}</TableCell>
                    {row.map((cell, j) => (
                      <TableCell
                        key={j}
                        className="max-w-56 truncate"
                        title={cell}
                      >
                        {cell}
                      </TableCell>
                    ))}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            <p className="mt-2 text-xs text-muted-foreground">
              First {preview.previewRows.length}/{preview.totalRows} rows ·
              original bytes retained separately from controlled values.
            </p>
            {preview.errors.length > 0 && (
              <div
                className="mt-4 max-h-64 overflow-auto rounded-md border border-status-danger/20 p-3"
                role="alert"
              >
                <h4 className="text-sm font-semibold text-status-danger">
                  Resolve {preview.errors.length} validation issues
                </h4>
                {preview.errors.map((issue, i) => (
                  <p key={i} className="mt-2 text-xs">
                    <strong>
                      {issue.row ? `Row ${issue.row}` : "Mapping"} ·{" "}
                      {issue.field}
                    </strong>{" "}
                    — {issue.message}
                  </p>
                ))}
              </div>
            )}
            {preview.state === "accepted" ? (
              <p
                role="status"
                className="mt-4 flex items-center gap-2 text-sm text-status-success"
              >
                <CheckCircle2 className="size-4" aria-hidden /> Accepted into
                this accounting cycle. Validation and dependent views now use
                this source.
              </p>
            ) : (
              <div className="mt-5 space-y-3 border-t border-border pt-4">
                <p className="text-xs text-muted-foreground">
                  {preview.originNote} All rows must validate; no partial
                  acceptance.
                </p>
                <label className="flex items-start gap-2 text-sm">
                  <input
                    aria-label="Confirm controlled import"
                    type="checkbox"
                    checked={confirmed}
                    disabled={!preview.canCommit || busy || frozen}
                    onChange={(e) => setConfirmed(e.target.checked)}
                    className="mt-1 size-4 accent-primary"
                  />{" "}
                  I reviewed the mapping and source. Replace this cycle’s
                  premium inputs and reset dependent reviews.
                </label>
                <Input
                  aria-label="Import acceptance reason"
                  placeholder="Record a reason (8–300 characters)"
                  value={reason}
                  maxLength={300}
                  onChange={(e) => setReason(e.target.value)}
                />
                <Button
                  disabled={
                    !confirmed ||
                    !preview.canCommit ||
                    reason.trim().length < 8 ||
                    busy ||
                    !!pending ||
                    frozen
                  }
                  onClick={() => void accept()}
                >
                  {pending ? "Accepting…" : "Accept controlled import"}
                </Button>
                <p className="text-[11px] text-muted-foreground">
                  Preview expires {preview.expiresAt}. Stale revision? Refresh,
                  then upload again.
                </p>
              </div>
            )}
          </div>
        </OverviewSection>
      )}
      <OverviewSection
        id="intake-history"
        number="03"
        title="Source history"
        aside={`${history?.accepted.length ?? 0} accepted files`}
      >
        <div className="ops-panel">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Source</TableHead>
                <TableHead>Classification</TableHead>
                <TableHead>Records</TableHead>
                <TableHead>State / reference</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {snapshot.sources.map((source) => (
                <TableRow key={source.id}>
                  <TableCell>{source.name}</TableCell>
                  <TableCell className="text-xs">
                    {source.classification}
                  </TableCell>
                  <TableCell>{source.recordCount}</TableCell>
                  <TableCell>
                    {source.available ? source.reference : "Not available"}
                  </TableCell>
                </TableRow>
              ))}
              {history?.accepted.map((item) => (
                <TableRow key={String(item.id)}>
                  <TableCell>{String(item.file_name)}</TableCell>
                  <TableCell>IMPORTED DATA</TableCell>
                  <TableCell>{String(item.accepted_rows)}</TableCell>
                  <TableCell
                    className="max-w-64 truncate"
                    title={String(item.sha256)}
                  >
                    {item.active ? "Active input" : "Retained source"} ·{" "}
                    {String(item.sha256)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </OverviewSection>
    </div>
  );
}
