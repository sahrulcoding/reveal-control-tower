"use client";

import { Circle, CircleDashed, RefreshCw } from "lucide-react";

import { useBackendHealth } from "@/hooks/use-backend-health";
import { formatDisplayTimestamp } from "@/lib/formatting/datetime";
import { BACKEND_HEALTH_LABEL } from "@/lib/domain/status";
import { Button } from "@/components/ui/button";
import { useSidebar } from "@/components/ui/sidebar";
import { cn } from "@/lib/utils";

export function BackendHealthIndicator() {
  const health = useBackendHealth();
  const { state, isMobile } = useSidebar();
  const collapsed = state === "collapsed" && !isMobile;
  const label = BACKEND_HEALTH_LABEL[health.status];
  const Icon = health.status === "unknown" ? CircleDashed : Circle;
  const tone = health.status === "connected" ? "text-status-success" : "text-status-neutral";

  if (collapsed) {
    return (
      <div className="flex justify-center border-b border-border pb-3" role="status" aria-live="polite" aria-label={`Backend ${label}`}>
        <Button type="button" variant="ghost" size="icon" onClick={health.refresh} className={cn("rounded-sm", tone)} aria-label={`Retry backend connection (${label})`} title={`Backend ${label} · Connectivity only · Retry`}>
          <Icon className={cn("size-3", health.status === "connected" && "fill-current")} aria-hidden />
        </Button>
      </div>
    );
  }

  return (
    <div className={cn("border-b border-border pb-3", collapsed ? "px-0" : "px-1")}>
      <div className="flex items-center justify-between gap-1">
        <div role="status" aria-live="polite" aria-label={`Backend ${label}`} className={cn("flex min-w-0 items-center gap-2 text-xs", tone)}>
          <Icon className={cn("size-3 shrink-0", health.status === "connected" && "fill-current")} aria-hidden />
          <span className={collapsed ? "sr-only" : "font-medium"}>Backend <span className="font-normal">· {label}</span></span>
        </div>
        <Button type="button" variant="ghost" size="icon-xs" onClick={health.refresh} className="shrink-0 rounded-sm text-muted-foreground" aria-label={`Retry backend connection (${label})`} title={`Backend ${label} · Retry`}>
          <RefreshCw className="size-3" aria-hidden />
        </Button>
      </div>
      {!collapsed ? (
        <div className="mt-2 space-y-1 text-xs leading-4 text-muted-foreground">
          <p>Connectivity only.<br />Not account readiness.</p>
          <p className="tabular-nums">{health.lastCheckedAt ? `Checked ${formatDisplayTimestamp(health.lastCheckedAt)}` : "Checking backend…"}</p>
          {health.status === "unknown" ? <p>Free hosting may take a minute to wake.</p> : null}
          {health.status === "unavailable" && health.detail ? <p className="break-words">{health.detail}</p> : null}
        </div>
      ) : null}
    </div>
  );
}
