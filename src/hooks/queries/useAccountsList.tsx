import { useMemo } from "react";
import type { UseQueryResult } from "@tanstack/react-query";
import { keepPreviousData, useQuery } from "@tanstack/react-query";

// providers
import { useManager } from "providers";
import type { QueryResult } from "@sito/dashboard-app";
import { useAuth } from "@sito/dashboard-app";

// types
import type { UseAccountsListPropsType } from "./types.ts";

// lib
import type { AccountDto, FilterAccountDto } from "lib";
import {
  applyHideDeletedEntitiesPreference,
  defaultAccountsListFilters,
  normalizeListFilters,
} from "lib";
import { useHideDeletedEntitiesPreference } from "./useHideDeletedEntitiesPreference";

import { AccountsQueryKeys } from "./queryKeys/accountsQueryKeys";

export function useAccountsList(
  props: UseAccountsListPropsType,
): UseQueryResult<QueryResult<AccountDto>> {
  const {
    filters = defaultAccountsListFilters,
    query = {},
    enabled = true,
  } = props;
  const hideDeletedEntities = useHideDeletedEntitiesPreference();

  const normalizedFilters = useMemo(
    () =>
      applyHideDeletedEntitiesPreference(
        normalizeListFilters(filters),
        hideDeletedEntities,
      ) as FilterAccountDto,
    [filters, hideDeletedEntities],
  );

  const parsedQuery = useMemo(
    () => ({
      sortingBy: query.sortingBy as keyof AccountDto,
      sortingOrder: query.sortingOrder,
      pageSize: query.pageSize,
    }),
    [query.pageSize, query.sortingBy, query.sortingOrder],
  );

  const manager = useManager();
  const { account } = useAuth();

  return useQuery({
    placeholderData: keepPreviousData,
    ...AccountsQueryKeys.list(parsedQuery, normalizedFilters),
    enabled: !!account?.id && enabled,
    queryFn: () => manager.Accounts.get(parsedQuery, { ...normalizedFilters }),
  });
}
