"use client";

import { useCallback, useMemo } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

import { demoScope } from "@/lib/demo/scope-options";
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
    () => parseScopeQuery(searchParams, demoScope),
    [searchParams],
  );

  const isDemoAccountSelected = matchesAccountScope(demoScope, query);

  const setQuery = useCallback(
    (next: ScopeQuery) => {
      router.replace(`${pathname}?${serializeScopeQuery(next)}`);
    },
    [pathname, router],
  );

  return {
    query,
    setQuery,
    isDemoAccountSelected,
    scope: demoScope,
  };
}
