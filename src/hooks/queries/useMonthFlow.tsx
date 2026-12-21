import type { UseQueryResult } from "@tanstack/react-query";
import { keepPreviousData, useQuery } from "@tanstack/react-query";

// @sito/dashboard-app
import { useAuth } from "@sito/dashboard-app";

// providers
import { useManager } from "providers";

// lib
import type { FilterMonthFlowDto, MonthFlowDto } from "lib";

import { TransactionsQueryKeys } from "./queryKeys/transactionsQueryKeys";

/** The whole window in one request; keeps the last data while another loads. */
export function useMonthFlow(
  filters: FilterMonthFlowDto,
  enabled = true,
): UseQueryResult<MonthFlowDto> {
  const manager = useManager();
  const { account } = useAuth();

  return useQuery({
    ...TransactionsQueryKeys.monthFlow(filters),
    enabled: enabled && !!account?.id,
    queryFn: () => manager.Transactions.getMonthFlow(filters),
    placeholderData: keepPreviousData,
  });
}
