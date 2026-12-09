import type { UseQueryResult } from "@tanstack/react-query";
import { useQuery } from "@tanstack/react-query";

// @sito/dashboard-app
import { useAuth } from "@sito/dashboard-app";

// providers
import { useManager } from "providers";

// lib
import type { FilterMonthSummaryDto, MonthSummaryDto } from "lib";

import { TransactionsQueryKeys } from "./queryKeys/transactionsQueryKeys";

export function useMonthSummary(
  filters: FilterMonthSummaryDto,
  enabled = true,
): UseQueryResult<MonthSummaryDto> {
  const manager = useManager();
  const { account } = useAuth();

  return useQuery({
    ...TransactionsQueryKeys.monthSummary(filters),
    enabled: enabled && !!account?.id,
    queryFn: () => manager.Transactions.getMonthSummary(filters),
  });
}
