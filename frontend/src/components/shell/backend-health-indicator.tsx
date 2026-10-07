"use client";

import { Circle, CircleAlert, CircleDashed } from "lucide-react";

import { StatusBadge } from "@/components/shared/status-badge";
import { useBackendHealth } from "@/hooks/use-backend-health";
import { formatDisplayTimestamp } from "@/lib/formatting/datetime";
import {
  BACKEND_HEALTH_LABEL,
  toneForBackendHealth,
} from "@/lib/domain/status";
import { Button } from "@/components/ui/button";

const healthIcon = {
  connected: Circle,
  unavailable: CircleAlert,
  unknown: CircleDashed,
} as const;

export function BackendHealthIndicator() {
  const health = useBackendHealth();
  const Icon = healthIcon[health.status];

  return (
    <div
      className="space-y-1.5 px-2 py-2"
      role="status"
      aria-live="polite"
      aria-label={`Backend ${BACKEND_HEALTH_LABEL[health.status]}`}
    >
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-medium text-sidebar-foreground/80">Backend</p>
        <Button
          type="button"
          variant="ghost"
          size="xs"
          onClick={health.refresh}
          className="h-6 px-1.5 text-xs text-muted-foreground"
        >
          Retry
        </Button>
      </div>
      <StatusBadge
        tone={toneForBackendHealth(health.status)}
        icon={<Icon className="size-3" aria-hidden />}
        className="normal-case"
      >
        {BACKEND_HEALTH_LABEL[health.status]}
      </StatusBadge>
      <p className="text-xs leading-4 text-muted-foreground">
        Connectivity only. Not account readiness.
      </p>
      {health.lastCheckedAt ? (
        <p className="text-xs text-muted-foreground">
          Last check {formatDisplayTimestamp(health.lastCheckedAt)}
        </p>
      ) : (
        <p className="text-xs text-muted-foreground">Checking backend…</p>
      )}
      {health.status === "unavailable" && health.detail ? (
        <p className="text-xs leading-4 text-status-danger">{health.detail}</p>
      ) : null}
    </div>
  );
}
