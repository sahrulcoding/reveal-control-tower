import type { Snapshot } from "@/lib/demo/contracts";
import {
  OverviewSection,
  labelClass,
} from "@/components/overview/overview-section";
import { ValidationQueue } from "./demo-panels";
export function QualityModule({ snapshot }: { snapshot: Snapshot }) {
  const q = snapshot.quality;
  const rows = [
    [
      "Release source completeness",
      q.releaseSourcesAvailable,
      q.releaseSourcesRequired,
      "Bank belongs to the settlement source set.",
    ],
    [
      "Premium / claim mapping coverage",
      q.mappedRecords,
      q.includedRecords,
      "Fields required by the demo rules are mapped; not the full 106-field case schema.",
    ],
    [
      "Premium validation passed",
      q.validationPassed,
      q.validationEvaluated,
      "Deterministic rule outcomes, not a composite trust score.",
    ],
  ];
  return (
    <div className="space-y-9">
      <OverviewSection
        id="quality-basis"
        number="01"
        title="Quality control basis"
      >
        <div className="divide-y divide-border border-y border-border bg-card">
          {rows.map(([label, passed, total, note]) => (
            <div
              key={String(label)}
              className="grid gap-3 p-5 md:grid-cols-[1fr_120px_1.2fr]"
            >
              <h3 className="text-sm font-medium">{label}</h3>
              <p className="text-xl font-medium tabular-nums">
                {passed}/{total}
              </p>
              <p className="text-sm leading-6 text-muted-foreground">{note}</p>
            </div>
          ))}
        </div>
        <p className="mt-4 text-sm leading-6 text-muted-foreground">
          {snapshot.evidenceNote}
        </p>
      </OverviewSection>
      <OverviewSection
        id="quality-results"
        number="02"
        title="Derived validation outcomes"
        aside={`${snapshot.blockingCount} blocker remains`}
      >
        <ValidationQueue results={snapshot.validation} />
      </OverviewSection>
      <p className={labelClass}>CALCULATED RESULT · evaluated by FastAPI</p>
    </div>
  );
}
