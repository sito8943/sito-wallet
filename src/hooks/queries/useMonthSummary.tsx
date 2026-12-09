import type { UseQueryResult } from "@tanstack/react-query";
import { keepPreviousData, useQuery } from "@tanstack/react-query";

// @sito/dashboard-app
import { useAuth } from "@sito/dashboard-app";

// providers
import { useManager } from "providers";

// lib
import type { FilterMonthSummaryDto, MonthSummaryDto } from "lib";

import { TransactionsQueryKeys } from "./queryKeys/transactionsQueryKeys";

export function useMonthSummary(
  filters: FilterMonthSummaryDto,
  options: {
    enabled?: boolean;
    /** Keeps the last data while another month loads (no layout jump). */
    keepPrevious?: boolean;
  } = {},
): UseQueryResult<MonthSummaryDto> {
  const { enabled = true, keepPrevious = false } = options;
  const manager = useManager();
  const { account } = useAuth();

  return useQuery({
    ...TransactionsQueryKeys.monthSummary(filters),
    enabled: enabled && !!account?.id,
    queryFn: () => manager.Transactions.getMonthSummary(filters),
    placeholderData: keepPrevious ? keepPreviousData : undefined,
  });
}
