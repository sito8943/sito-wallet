import type { UseQueryResult } from "@tanstack/react-query";
import { keepPreviousData, useQuery } from "@tanstack/react-query";

// @sito/dashboard-app
import { useAuth } from "@sito/dashboard-app";

// providers
import { useManager } from "providers";

// lib
import type { IncomeTargetDto } from "lib";

import { IncomeTargetsQueryKeys } from "./queryKeys/incomeTargetsQueryKeys";

export { IncomeTargetsQueryKeys };

/** The income targets of a year; off while `enabled` is false. */
export function useIncomeTargets(
  year: number,
  enabled = true,
): UseQueryResult<IncomeTargetDto[]> {
  const manager = useManager();
  const { account } = useAuth();

  return useQuery({
    ...IncomeTargetsQueryKeys.year(year),
    enabled: enabled && !!account?.id,
    queryFn: () => manager.IncomeTargets.getYear(year),
    // Changing the year keeps the rows on screen until the new ones arrive
    placeholderData: keepPreviousData,
  });
}
