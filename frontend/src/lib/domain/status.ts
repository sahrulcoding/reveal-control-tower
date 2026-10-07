export type DataMode = "demo" | "imported" | "case_baseline";

export type BackendHealthStatus = "unknown" | "connected" | "unavailable";

export type ReleaseStatus =
  | "not_assessed"
  | "processing"
  | "blocked"
  | "review_required"
  | "ready_for_approval"
  | "released"
  | "superseded";

export type SettlementStatus =
  | "not_started"
  | "awaiting_bank"
  | "allocation_pending"
  | "reconciled"
  | "closed";

export type ExceptionSeverity = "blocking" | "warning" | "info";

export type ExceptionWorkflowState =
  | "open"
  | "in_review"
  | "awaiting_source"
  | "pending_approval"
  | "resolved";

export type PipelineStage =
  | "received"
  | "standardized"
  | "validated"
  | "reconciled"
  | "cleared"
  | "on_hold";

export type DatasetKind = "premium" | "claims";

export type StatusTone = "success" | "warning" | "danger" | "info" | "neutral";

export const DATA_MODE_LABEL: Record<DataMode, string> = {
  demo: "DEMO DATA — synthetic",
  imported: "IMPORTED DATA",
  case_baseline: "CASE BASELINE",
};

export const RELEASE_STATUS_LABEL: Record<ReleaseStatus, string> = {
  not_assessed: "Not assessed",
  processing: "Processing",
  blocked: "Blocked",
  review_required: "Review required",
  ready_for_approval: "Ready for approval",
  released: "Released",
  superseded: "Superseded",
};

export const BACKEND_HEALTH_LABEL: Record<BackendHealthStatus, string> = {
  unknown: "Unknown",
  connected: "Connected",
  unavailable: "Unavailable",
};

export function toneForBackendHealth(status: BackendHealthStatus): StatusTone {
  switch (status) {
    case "connected":
      return "success";
    case "unavailable":
      return "neutral";
    case "unknown":
      return "neutral";
  }
}

export function toneForReleaseStatus(status: ReleaseStatus): StatusTone {
  switch (status) {
    case "released":
      return "success";
    case "ready_for_approval":
      return "info";
    case "review_required":
      return "warning";
    case "blocked":
      return "danger";
    case "processing":
      return "info";
    case "not_assessed":
    case "superseded":
      return "neutral";
  }
}
