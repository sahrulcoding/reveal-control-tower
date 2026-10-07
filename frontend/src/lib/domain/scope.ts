import type { IsoCurrency } from "@/lib/domain/money";

export type ScopeRef = {
  accountId: string;
  cedantId: string;
  cedantName: string;
  treatyId: string;
  treatyName: string;
  periodId: string;
  periodLabel: string;
  currency: IsoCurrency;
};

export type ScopeQuery = {
  cedant: string;
  period: string;
  treaty: string;
  currency: IsoCurrency;
};

export function scopeToQuery(scope: ScopeRef): ScopeQuery {
  return {
    cedant: scope.cedantId,
    period: scope.periodId,
    treaty: scope.treatyId,
    currency: scope.currency,
  };
}

export function parseScopeQuery(
  params: URLSearchParams,
  fallback: ScopeRef
): ScopeQuery {
  const currency = params.get("currency");

  return {
    cedant: params.get("cedant") ?? fallback.cedantId,
    period: params.get("period") ?? fallback.periodId,
    treaty: params.get("treaty") ?? fallback.treatyId,
    currency: currency === "IDR" ? "IDR" : fallback.currency,
  };
}

export function serializeScopeQuery(query: ScopeQuery): string {
  const params = new URLSearchParams({
    cedant: query.cedant,
    period: query.period,
    treaty: query.treaty,
    currency: query.currency,
  });

  return params.toString();
}

export function matchesAccountScope(
  scope: ScopeRef,
  query: ScopeQuery
): boolean {
  return (
    scope.cedantId === query.cedant &&
    scope.periodId === query.period &&
    scope.treatyId === query.treaty &&
    scope.currency === query.currency
  );
}
