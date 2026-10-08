import type { WorkItem, CycleSummary } from "./contracts";
export type WorkFilters = {
  search: string;
  status: string;
  category: string;
  sort: string;
};
export function filterWork(
  items: WorkItem[],
  filters: WorkFilters,
): WorkItem[] {
  const q = filters.search.trim().toLowerCase();
  const priority: Record<string, number> = { Critical: 0, High: 1, Normal: 2 };
  return items
    .filter(
      (w) =>
        (!q ||
          [w.title, w.entity, w.cedantName, w.accountId, w.periodId, w.owner]
            .join(" ")
            .toLowerCase()
            .includes(q)) &&
        (filters.status === "all" || w.status === filters.status) &&
        (filters.category === "all" || w.category === filters.category),
    )
    .sort((a, b) =>
      filters.sort === "age"
        ? b.ageDays - a.ageDays
        : filters.sort === "difference"
          ? a.difference === null
            ? b.difference === null
              ? 0
              : 1
            : b.difference === null
              ? -1
              : compareMoney(b.difference, a.difference)
          : filters.sort === "due"
            ? (a.dueDate ?? "9999").localeCompare(b.dueDate ?? "9999")
            : priority[a.priority] - priority[b.priority] ||
              a.id.localeCompare(b.id),
    );
}
export function compareMoney(a: string | null, b: string | null) {
  if (a === null) return b === null ? 0 : 1;
  if (b === null) return -1;
  const x = BigInt(a),
    y = BigInt(b);
  return x === y ? 0 : x > y ? 1 : -1;
}
export function filterCycles(
  items: CycleSummary[],
  q: string,
  status: string,
  kind: "statements" | "settlement",
  sort: string,
) {
  const query = q.trim().toLowerCase();
  return items
    .filter(
      (c) =>
        (!query ||
          [
            c.cedantName,
            c.accountId,
            c.periodLabel,
            c.datasetId,
            c.bankReference,
          ]
            .join(" ")
            .toLowerCase()
            .includes(query)) &&
        (status === "all" ||
          (kind === "statements" ? c.releaseStatus : c.settlementStatus) ===
            status),
    )
    .sort((a, b) =>
      sort === "amount"
        ? compareMoney(b.controlledStatement, a.controlledStatement)
        : sort === "cedant"
          ? a.cedantName.localeCompare(b.cedantName) ||
            b.periodId.localeCompare(a.periodId)
          : b.periodId.localeCompare(a.periodId) ||
            a.cedantName.localeCompare(b.cedantName),
    );
}
