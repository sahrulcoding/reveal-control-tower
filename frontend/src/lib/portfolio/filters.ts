import type { Catalog, PortfolioFilters } from "./contracts";

export const defaultFilters: PortfolioFilters = {
  cedant: "all",
  businessLine: "all",
  period: "2026-Q2",
  treaty: "all",
};
export const workspaceViews = [
  "overview",
  "intake",
  "quality",
  "validation",
  "reconciliation",
  "claims",
  "audit",
] as const;
export type WorkspaceView = (typeof workspaceViews)[number];

export function parsePortfolioFilters(
  params: Pick<URLSearchParams, "get">,
): PortfolioFilters {
  return {
    cedant: params.get("cedant") ?? "all",
    businessLine: params.get("businessLine") ?? "all",
    period: params.get("period") ?? defaultFilters.period,
    treaty: params.get("treaty") ?? "all",
  };
}
export function filterQuery(filters: PortfolioFilters): string {
  return new URLSearchParams(filters).toString();
}
export function changeFilter(
  filters: PortfolioFilters,
  key: keyof PortfolioFilters,
  value: string,
): PortfolioFilters {
  return {
    ...filters,
    [key]: value,
    ...(["cedant", "businessLine"].includes(key) ? { treaty: "all" } : {}),
  };
}
export function contextualTreaties(
  catalog: Catalog,
  filters: PortfolioFilters,
) {
  return catalog.treaties.filter(
    (t) =>
      (filters.cedant === "all" || t.cedantId === filters.cedant) &&
      (filters.businessLine === "all" ||
        t.businessLineId === filters.businessLine),
  );
}
export function accountLink(
  accountId: string,
  period: string,
  view: WorkspaceView,
  filters: PortfolioFilters,
): string {
  return `/accounts/${encodeURIComponent(accountId)}?${filterQuery({ ...filters, period })}&view=${view}`;
}
export function displayOperation(text: string): string {
  return text
    .replaceAll("DEMO DATA — synthetic", "SYNTHETIC SANDBOX DATA")
    .replaceAll("TA Analyst — Demo", "TA Analyst · Sandbox")
    .replace(/^Demo (.)/, (_, first: string) => first.toUpperCase())
    .replaceAll("demo statement", "statement")
    .replaceAll("demo sign-off", "sign-off")
    .replaceAll("Demo analyst", "Analyst")
    .replaceAll("USER / DEMO ACTION", "USER ACTION · SANDBOX")
    .replaceAll("DEMO RULE", "SYNTHETIC SANDBOX DATA");
}
