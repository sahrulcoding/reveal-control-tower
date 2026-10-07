/**
 * CASE BASELINE — numbers and wording from the case PDF only.
 * Do not import this into operational DEMO DATA aggregates or live tiles.
 */
export const caseBaseline = {
  evidenceType: "case_baseline" as const,
  label: "CASE BASELINE",
  items: [
    {
      id: "reported-ae",
      reportedPercent: 112,
      wording: "Reported A/E rose from 103% to 112%",
      source: "S1 p.4",
    },
    {
      id: "first-pass",
      wording: "Data passed without manual repair 38%",
      source: "S1 p.6",
      caveat: "Denominator unit is not confirmed in the case source",
    },
    {
      id: "rk-turnaround",
      wording: "RK 21 days versus an internal limit of 10 days",
      source: "S1 p.6",
    },
  ],
} as const;
