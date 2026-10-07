"use client";

import { useCallback, useMemo } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

import { overviewFixture } from "@/lib/demo/overview-fixture";
import {
  matchesAccountScope,
  parseScopeQuery,
  serializeScopeQuery,
  type ScopeQuery,
} from "@/lib/domain/scope";

export function useAccountScope() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const query = useMemo(
    () => parseScopeQuery(searchParams, overviewFixture.scope),
    [searchParams]
  );

  const isDemoAccountSelected = matchesAccountScope(
    overviewFixture.scope,
    query
  );

  const setQuery = useCallback(
    (next: ScopeQuery) => {
      router.replace(`${pathname}?${serializeScopeQuery(next)}`);
    },
    [pathname, router]
  );

  return {
    query,
    setQuery,
    isDemoAccountSelected,
    scope: overviewFixture.scope,
  };
}
