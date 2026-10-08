import type {
  Catalog,
  Portfolio,
  PortfolioFilters,
} from "@/lib/portfolio/contracts";
import { filterQuery } from "@/lib/portfolio/filters";
import { requestApi } from "./demo";

export async function requestCatalog(signal?: AbortSignal): Promise<Catalog> {
  return requestApi<Catalog>("", "/portfolio/catalog", undefined, "", signal);
}
export async function requestPortfolio(
  session: string,
  filters: PortfolioFilters,
  signal?: AbortSignal,
): Promise<Portfolio> {
  return requestApi<Portfolio>(
    session,
    `/portfolio?${filterQuery(filters)}`,
    undefined,
    "",
    signal,
  );
}
