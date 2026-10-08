"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from "react";
import {
  useParams,
  usePathname,
  useRouter,
  useSearchParams,
} from "next/navigation";
import type { Snapshot } from "@/lib/demo/contracts";
import type {
  Account,
  Catalog,
  Portfolio,
  PortfolioFilters,
} from "@/lib/portfolio/contracts";
import {
  accountLink,
  filterQuery,
  parsePortfolioFilters,
  workspaceViews,
  type WorkspaceView,
} from "@/lib/portfolio/filters";
import type { OperationalRegister } from "@/lib/operations/contracts";
import { requestApi, DemoRequestError, requestDemo } from "@/lib/api/demo";
import { requestCatalog, requestPortfolio } from "@/lib/api/portfolio";

export type Drawer =
  | {
      type: "exception" | "calculation" | "source" | "stage" | "audit";
      id: string;
    }
  | { type: "claim" }
  | { type: "controls"; kind: "release" | "settlement" };
type Cached<T> = {
  key: string;
  value: T | null;
  error: string | null;
  status: number;
};
type Context = {
  register: OperationalRegister | null;
  registerPending: boolean;
  registerError: string | null;
  refreshRegister: () => Promise<void>;
  isRegisterView: boolean;
  requestCycle: <T>(path: string, body?: unknown) => Promise<T>;
  snapshot: Snapshot | null;
  pending: string | null;
  error: string | null;
  cycleMissing: boolean;
  refresh: () => Promise<void>;
  perform: (path: string, reason?: string) => Promise<boolean>;
  drawer: Drawer | null;
  openDrawer: (drawer: Drawer) => void;
  closeDrawer: () => void;
  returnFocus: RefObject<HTMLElement | null>;
  catalog: Catalog | null;
  catalogError: string | null;
  refreshCatalog: () => Promise<void>;
  portfolio: Portfolio | null;
  portfolioPending: boolean;
  portfolioError: string | null;
  refreshPortfolio: () => Promise<void>;
  filters: PortfolioFilters;
  setFilters: (filters: PortfolioFilters) => void;
  activeAccount: Account | null;
  activeAccountId: string | null;
  period: string;
  isAccountView: boolean;
  view: WorkspaceView;
  setView: (view: WorkspaceView) => void;
  accountHref: (id: string, view?: WorkspaceView, period?: string) => string;
  portfolioHref: (path?: string) => string;
};
const OperationsContext = createContext<Context | null>(null);
const legacyRoutes: Record<string, WorkspaceView> = {
  "/data-intake": "intake",
  "/data-quality": "quality",
  "/validation": "validation",
  "/reconciliation": "reconciliation",
  "/claims-review": "claims",
  "/audit-trail": "audit",
};
const actionNames: Record<string, string> = {
  "/demo/reset": "reset",
  "/demo/validation/run": "validate",
  "/demo/exceptions/DEMO-EX-01/apply-correction": "correct",
  "/demo/claims/SYN-CLM-001/review": "claim-review",
  "/demo/reconciliation/review": "recon-review",
  "/demo/sign-off": "sign-off",
  "/demo/release": "release",
  "/demo/scenario/advance-bank": "advance-bank",
  "/demo/reconciliation/allocate": "allocate",
};
function message(error: unknown) {
  return error instanceof Error
    ? error.message
    : "Control service unavailable.";
}

export function DemoProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useParams<{ accountId?: string }>();
  const search = useSearchParams();
  const filters = parsePortfolioFilters(search);
  const filterKey = filterQuery(filters);
  const period = filters.period;
  const isRegisterView = ["/my-work", "/statements", "/settlement"].includes(
    pathname,
  );
  const isAccountView = !!params.accountId || pathname in legacyRoutes;
  const activeAccountId =
    params.accountId ??
    (isAccountView ? (search.get("account") ?? "DEMO-ACCT-01") : null);
  const cycleKey = activeAccountId ? `${activeAccountId}@${period}` : "";
  const requestedView = search.get("view");
  const view: WorkspaceView =
    legacyRoutes[pathname] ??
    (workspaceViews.includes(requestedView as WorkspaceView)
      ? (requestedView as WorkspaceView)
      : "overview");
  const session = useRef("");
  const busy = useRef(false);
  const snapshotRef = useRef<Cached<Snapshot> | null>(null);
  const [registerCache, setRegisterCache] =
    useState<Cached<OperationalRegister> | null>(null);
  const [registerRefreshing, setRegisterRefreshing] = useState(false);
  const [catalog, setCatalog] = useState<Catalog | null>(null);
  const [catalogError, setCatalogError] = useState<string | null>(null);
  const [cycleCache, setCycleCache] = useState<Cached<Snapshot> | null>(null);
  const [portfolioCache, setPortfolioCache] =
    useState<Cached<Portfolio> | null>(null);
  const [actionPending, setActionPending] = useState<{
    key: string;
    path: string;
  } | null>(null);
  const [portfolioRefreshing, setPortfolioRefreshing] = useState(false);
  const [drawerState, setDrawerState] = useState<{
    key: string;
    value: Drawer;
  } | null>(null);
  const returnFocus = useRef<HTMLElement | null>(null);
  const drawerOpen = useRef(false);
  const activeAccount =
    catalog?.accounts.find((account) => account.id === activeAccountId) ?? null;
  const snapshot = cycleCache?.key === cycleKey ? cycleCache.value : null;
  const error = cycleCache?.key === cycleKey ? cycleCache.error : null;
  const pending = actionPending
    ? actionPending.path
    : cycleKey && cycleCache?.key !== cycleKey
      ? "load"
      : null;
  const portfolio =
    portfolioCache?.key === filterKey ? portfolioCache.value : null;
  const portfolioError =
    portfolioCache?.key === filterKey ? portfolioCache.error : null;
  const drawer = drawerState?.key === cycleKey ? drawerState.value : null;
  const accept = useCallback((value: Snapshot, key: string) => {
    const record = { key, value, error: null, status: 200 };
    snapshotRef.current = record;
    setCycleCache(record);
  }, []);
  const cyclePath = activeAccountId
    ? `/accounts/${encodeURIComponent(activeAccountId)}/cycles/${encodeURIComponent(period)}`
    : "";
  useEffect(() => {
    const existing = sessionStorage.getItem("reveal-demo-session");
    session.current = existing ?? crypto.randomUUID();
    sessionStorage.setItem("reveal-demo-session", session.current);
    const controller = new AbortController();
    void requestCatalog(controller.signal)
      .then(setCatalog)
      .catch((error) => {
        if (!controller.signal.aborted) setCatalogError(message(error));
      });
    return () => controller.abort();
  }, []);
  useEffect(() => {
    drawerOpen.current = false;
    if (!cyclePath) return;
    const controller = new AbortController();
    void requestDemo(
      session.current,
      `${cyclePath}/snapshot`,
      undefined,
      "",
      controller.signal,
    )
      .then((value) => accept(value, cycleKey))
      .catch((error) => {
        if (!controller.signal.aborted)
          setCycleCache({
            key: cycleKey,
            value: null,
            error: message(error),
            status: error instanceof DemoRequestError ? error.status : 0,
          });
      });
    return () => controller.abort();
  }, [cyclePath, cycleKey, accept]);
  useEffect(() => {
    if (isAccountView || isRegisterView) return;
    const controller = new AbortController();
    const parsed = parsePortfolioFilters(new URLSearchParams(filterKey));
    void requestPortfolio(session.current, parsed, controller.signal)
      .then((value) =>
        setPortfolioCache({ key: filterKey, value, error: null, status: 200 }),
      )
      .catch((error) => {
        if (!controller.signal.aborted)
          setPortfolioCache({
            key: filterKey,
            value: null,
            error: message(error),
            status: 0,
          });
      });
    return () => controller.abort();
  }, [filterKey, isAccountView, isRegisterView, pathname]);
  const refreshRegister = useCallback(async () => {
    setRegisterRefreshing(true);
    try {
      const value = await requestApi<OperationalRegister>(
        session.current,
        `/operations/register?${filterKey}`,
      );
      setRegisterCache({ key: filterKey, value, error: null, status: 200 });
    } catch (error) {
      setRegisterCache({
        key: filterKey,
        value: null,
        error: message(error),
        status: 0,
      });
    } finally {
      setRegisterRefreshing(false);
    }
  }, [filterKey]);
  useEffect(() => {
    if (!isRegisterView) return;
    const controller = new AbortController();
    void requestApi<OperationalRegister>(
      session.current,
      `/operations/register?${filterKey}`,
      undefined,
      "",
      controller.signal,
    )
      .then((value) =>
        setRegisterCache({ key: filterKey, value, error: null, status: 200 }),
      )
      .catch((error) => {
        if (!controller.signal.aborted)
          setRegisterCache({
            key: filterKey,
            value: null,
            error: message(error),
            status: 0,
          });
      });
    return () => controller.abort();
  }, [filterKey, isRegisterView, pathname]);
  const requestCycle = useCallback(
    <T,>(path: string, body?: unknown) =>
      requestApi<T>(
        session.current,
        `${cyclePath}${path}`,
        undefined,
        "",
        undefined,
        body,
      ),
    [cyclePath],
  );
  const refreshCatalog = useCallback(async () => {
    try {
      setCatalog(await requestCatalog());
      setCatalogError(null);
    } catch (error) {
      setCatalogError(message(error));
    }
  }, []);
  const refreshPortfolio = useCallback(async () => {
    setPortfolioRefreshing(true);
    try {
      const value = await requestPortfolio(
        session.current,
        parsePortfolioFilters(new URLSearchParams(filterKey)),
      );
      setPortfolioCache({ key: filterKey, value, error: null, status: 200 });
    } catch (error) {
      setPortfolioCache({
        key: filterKey,
        value: null,
        error: message(error),
        status: 0,
      });
    } finally {
      setPortfolioRefreshing(false);
    }
  }, [filterKey]);
  const refresh = useCallback(async () => {
    if (!cyclePath || busy.current) return;
    busy.current = true;
    setActionPending({ key: cycleKey, path: "refresh" });
    try {
      accept(
        await requestDemo(session.current, `${cyclePath}/snapshot`),
        cycleKey,
      );
    } catch (error) {
      setCycleCache({
        key: cycleKey,
        value:
          snapshotRef.current?.key === cycleKey
            ? snapshotRef.current.value
            : null,
        error: message(error),
        status: error instanceof DemoRequestError ? error.status : 0,
      });
    } finally {
      busy.current = false;
      setActionPending(null);
    }
  }, [accept, cycleKey, cyclePath]);
  const perform = useCallback(
    async (path: string, reason = "Explicit sandbox action by TA Analyst.") => {
      const exception = path.match(
        /^\/demo\/exceptions\/([^/]+)\/apply-correction$/,
      );
      const imported = path.match(/^\/imports\/([a-zA-Z0-9-]+)\/commit$/);
      const name = imported
        ? "import"
        : (actionNames[path] ??
          (exception
            ? "correct"
            : path.startsWith("/demo/claims/")
              ? "claim-review"
              : undefined));
      const cached = snapshotRef.current;
      if (!name || busy.current || cached?.key !== cycleKey || !cached.value)
        return false;
      const recordId = exception
        ? cached.value.validation.find((v) => v.id === exception[1])?.recordId
        : null;
      if (exception && !recordId) return false;
      busy.current = true;
      setActionPending({ key: cycleKey, path });
      try {
        accept(
          await requestDemo(
            session.current,
            imported
              ? `${cyclePath}${path}`
              : `${cyclePath}/actions/${name}${recordId ? `?recordId=${encodeURIComponent(recordId)}` : ""}`,
            cached.value.revision,
            reason,
            undefined,
            imported
              ? {
                  expectedRevision: cached.value.revision,
                  confirmed: true,
                  reason,
                }
              : undefined,
          ),
          cycleKey,
        );
        setPortfolioCache(null);
        setRegisterCache(null);
        return true;
      } catch (error) {
        let current = cached.value;
        if (error instanceof DemoRequestError && error.status === 409) {
          try {
            current = await requestDemo(
              session.current,
              `${cyclePath}/snapshot`,
            );
            setPortfolioCache(null);
            setRegisterCache(null);
            snapshotRef.current = {
              key: cycleKey,
              value: current,
              error: null,
              status: 200,
            };
          } catch {}
        }
        setCycleCache({
          key: cycleKey,
          value: current,
          error: message(error),
          status: error instanceof DemoRequestError ? error.status : 0,
        });
        return false;
      } finally {
        busy.current = false;
        setActionPending(null);
      }
    },
    [accept, cycleKey, cyclePath],
  );
  const setFilters = (next: PortfolioFilters) => {
    const values = new URLSearchParams(search.toString());
    for (const [key, value] of Object.entries(next)) values.set(key, value);
    values.delete("inspect");
    router.push(`${pathname}?${values}`);
  };
  const setView = (next: WorkspaceView) => {
    const values = new URLSearchParams(search.toString());
    values.set("view", next);
    values.delete("inspect");
    router.push(`${pathname}?${values}`, { scroll: false });
  };
  const openDrawer = useCallback(
    (value: Drawer) => {
      if (!drawerOpen.current)
        returnFocus.current =
          document.activeElement instanceof HTMLElement
            ? document.activeElement
            : null;
      drawerOpen.current = true;
      setDrawerState({ key: cycleKey, value });
    },
    [cycleKey],
  );
  const lastInspection = useRef("");
  const inspection = search.get("inspect");
  useEffect(() => {
    if (!snapshot || !inspection) return;
    const key = `${cycleKey}/${inspection}`;
    if (lastInspection.current === key) return;
    lastInspection.current = key;
    const [kind, id] = inspection.split(":");
    const timer = setTimeout(() => {
      if (kind === "exception" && snapshot.validation.some((v) => v.id === id))
        openDrawer({ type: "exception", id });
      else if (kind === "claim") openDrawer({ type: "claim" });
      else if (kind === "release" || kind === "settlement")
        openDrawer({ type: "controls", kind });
    }, 0);
    return () => clearTimeout(timer);
  }, [snapshot, inspection, cycleKey, openDrawer]);
  const closeDrawer = useCallback(() => {
    drawerOpen.current = false;
    setDrawerState(null);
  }, []);
  return (
    <OperationsContext.Provider
      value={{
        register: registerCache?.key === filterKey ? registerCache.value : null,
        registerError:
          registerCache?.key === filterKey ? registerCache.error : null,
        registerPending:
          registerRefreshing ||
          (isRegisterView && registerCache?.key !== filterKey),
        refreshRegister,
        isRegisterView,
        requestCycle,
        snapshot,
        pending,
        error,
        cycleMissing: cycleCache?.key === cycleKey && cycleCache.status === 404,
        refresh,
        perform,
        drawer,
        openDrawer,
        closeDrawer,
        returnFocus,
        catalog,
        catalogError,
        refreshCatalog,
        portfolio,
        portfolioPending:
          portfolioRefreshing ||
          (!isAccountView &&
            !isRegisterView &&
            portfolioCache?.key !== filterKey),
        portfolioError,
        refreshPortfolio,
        filters,
        setFilters,
        activeAccount,
        activeAccountId,
        period,
        isAccountView,
        view,
        setView,
        accountHref: (id, view = "overview", periodId = period) =>
          accountLink(
            id,
            periodId === "all" ? "2026-Q2" : periodId,
            view,
            filters,
          ) + (search.get("guided") === "1" ? "&guided=1" : ""),
        portfolioHref: (path = "/overview") =>
          `${path}?${filterQuery({ ...filters, period: filters.period === "all" && !["/my-work", "/statements", "/settlement"].includes(path) ? "2026-Q2" : filters.period })}`,
      }}
    >
      {children}
    </OperationsContext.Provider>
  );
}

export function useDemo() {
  const value = useContext(OperationsContext);
  if (!value) throw new Error("OperationsProvider is required");
  return value;
}
