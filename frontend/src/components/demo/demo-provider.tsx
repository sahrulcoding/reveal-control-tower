"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type { Snapshot } from "@/lib/demo/contracts";
import { DemoRequestError, requestDemo } from "@/lib/api/demo";

export type Drawer =
  | {
      type: "exception" | "calculation" | "source" | "stage" | "audit";
      id: string;
    }
  | { type: "claim" }
  | { type: "controls"; kind: "release" | "settlement" };
type DemoContextValue = {
  snapshot: Snapshot | null;
  pending: string | null;
  error: string | null;
  refresh: () => Promise<void>;
  perform: (path: string, reason?: string) => Promise<boolean>;
  drawer: Drawer | null;
  openDrawer: (drawer: Drawer) => void;
  closeDrawer: () => void;
  returnFocus: React.RefObject<HTMLElement | null>;
};
const DemoContext = createContext<DemoContextValue | null>(null);

export function DemoProvider({ children }: { children: ReactNode }) {
  const [snapshot, setSnapshot] = useState<Snapshot | null>(null);
  const [pending, setPending] = useState<string | null>("load");
  const [error, setError] = useState<string | null>(null);
  const [drawer, setDrawer] = useState<Drawer | null>(null);
  const session = useRef<string>("");
  const snapshotRef = useRef<Snapshot | null>(null);
  const busy = useRef(false);
  const returnFocus = useRef<HTMLElement | null>(null);
  const drawerOpen = useRef(false);
  const accept = useCallback((value: Snapshot) => {
    snapshotRef.current = value;
    setSnapshot(value);
  }, []);
  useEffect(() => {
    const controller = new AbortController();
    // One browser-scoped in-memory backend session; reloads retain state until server restart.
    const existing = sessionStorage.getItem("reveal-demo-session");
    session.current = existing ?? crypto.randomUUID();
    sessionStorage.setItem("reveal-demo-session", session.current);
    void requestDemo(
      session.current,
      undefined,
      undefined,
      "",
      controller.signal,
    )
      .then(accept)
      .catch((error) => {
        if (!controller.signal.aborted)
          setError(
            error instanceof Error ? error.message : "Demo engine unavailable.",
          );
      })
      .finally(() => {
        if (!controller.signal.aborted) setPending(null);
      });
    return () => controller.abort();
  }, [accept]);
  const refresh = useCallback(async () => {
    if (busy.current) return;
    busy.current = true;
    setPending("refresh");
    setError(null);
    try {
      accept(await requestDemo(session.current));
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Demo engine unavailable.",
      );
    } finally {
      busy.current = false;
      setPending(null);
    }
  }, [accept]);
  const perform = useCallback(
    async (path: string, reason = "Explicit action by TA Analyst — Demo.") => {
      if (busy.current || !snapshotRef.current) return false;
      busy.current = true;
      setPending(path);
      setError(null);
      try {
        accept(
          await requestDemo(
            session.current,
            path,
            snapshotRef.current.revision,
            reason,
          ),
        );
        return true;
      } catch (error) {
        setError(
          error instanceof Error ? error.message : "Demo action failed.",
        );
        if (error instanceof DemoRequestError && error.status === 409) {
          try {
            accept(await requestDemo(session.current));
          } catch {}
        }
        return false;
      } finally {
        busy.current = false;
        setPending(null);
      }
    },
    [accept],
  );
  const openDrawer = useCallback((value: Drawer) => {
    if (!drawerOpen.current)
      returnFocus.current =
        document.activeElement instanceof HTMLElement
          ? document.activeElement
          : null;
    drawerOpen.current = true;
    setDrawer(value);
  }, []);
  const closeDrawer = useCallback(() => {
    drawerOpen.current = false;
    setDrawer(null);
  }, []);
  return (
    <DemoContext.Provider
      value={{
        snapshot,
        pending,
        error,
        refresh,
        perform,
        drawer,
        openDrawer,
        closeDrawer,
        returnFocus,
      }}
    >
      {children}
    </DemoContext.Provider>
  );
}

export function useDemo() {
  const value = useContext(DemoContext);
  if (!value) throw new Error("DemoProvider is required");
  return value;
}
