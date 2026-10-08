"use client";

import { useCallback, useEffect, useState } from "react";

import {
  fetchBackendHealth,
  type HealthResponse,
} from "@/lib/api/health";
import type { BackendHealthStatus } from "@/lib/domain/status";

const HEALTH_TIMEOUT_MS = 95000;

export type BackendHealthState = {
  status: BackendHealthStatus;
  service: string | null;
  lastCheckedAt: Date | null;
  detail: string | null;
  refresh: () => void;
};

export function useBackendHealth(): BackendHealthState {
  const [status, setStatus] = useState<BackendHealthStatus>("unknown");
  const [service, setService] = useState<string | null>(null);
  const [lastCheckedAt, setLastCheckedAt] = useState<Date | null>(null);
  const [detail, setDetail] = useState<string | null>(null);
  const [requestId, setRequestId] = useState(0);

  const refresh = useCallback(() => {
    setStatus("unknown");
    setRequestId((current) => current + 1);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    let timedOut = false;
    const timeout = window.setTimeout(() => {
      timedOut = true;
      controller.abort();
    }, HEALTH_TIMEOUT_MS);

    const check = async () => {
      try {
        const data: HealthResponse = await fetchBackendHealth(controller.signal);
        setStatus("connected");
        setService(data.service);
        setDetail(`${data.service} — ${data.status}`);
        setLastCheckedAt(new Date());
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") {
          if (!timedOut) {
            return;
          }
          setStatus("unavailable");
          setService(null);
          setDetail("Backend request timed out");
          setLastCheckedAt(new Date());
          return;
        }
        setStatus("unavailable");
        setService(null);
        setDetail(
          error instanceof Error ? error.message : "Backend connection failed"
        );
        setLastCheckedAt(new Date());
      }
    };

    void check();

    return () => {
      window.clearTimeout(timeout);
      controller.abort();
    };
  }, [requestId]);

  return {
    status,
    service,
    lastCheckedAt,
    detail,
    refresh,
  };
}
