import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";

// icons
import { faPlus, faListUl } from "@fortawesome/free-solid-svg-icons";

// react-query
import { useQuery } from "@tanstack/react-query";

// @sito/dashboard-app
import type { QueryParam } from "@sito/dashboard-app";
import { IconButton, useAuth, useDialog } from "@sito/dashboard-app";
import { SortOrder } from "@sito/dashboard";

// lib
import type { FilterTransactionDto, TransactionDto } from "lib";
import { getTransactionCategoryDisplayName, normalizeListFilters } from "lib";

// hooks
import { TransactionsQueryKeys, useTransactionCategoriesCommon } from "hooks";

// providers
import { useManager } from "providers";

// views
import { AddTransactionDialog } from "../../../../Transactions/components";
import { useAddTransaction } from "../../../../Transactions/hooks";

// components
import { ConfigFormDialog } from "./ConfigFormDialog";
import { ActiveFilters } from "./ActiveFilters";
import { DashboardCard } from "../DashboardCard";
import { RecentTransactionsDialog } from "views/Transactions";
import { resolveCardConfig } from "../utils";
import { LastTransactionsList } from "./LastTransactionsList";

// styles
import "../styles.css";

// types
import type { LastTransactionsPropsType } from "./types";
import type { CardConfigOverrideType } from "../types";

// utils
import {
  formToDto,
  CONFIG_KEYS,
  getActiveFiltersCount,
  parseFormConfig,
} from "./utils";
import { QueryError } from "components";

export const LastTransactionsCard = (props: LastTransactionsPropsType) => {
  const { title, config, id, user, onDelete, dragHandleProps } = props;
  const { t } = useTranslation();
  const manager = useManager();
  const { account: authAccount } = useAuth();
  const categoriesCommon = useTransactionCategoriesCommon();
  const [configOverride, setConfigOverride] =
    useState<CardConfigOverrideType | null>(null);
  const effectiveConfig = resolveCardConfig(config, configOverride);

  // Everything derives from the (opaque) config string, so a single memo keyed
  // on it keeps the React Compiler happy — deriving filters/query in separate
  // memos off `account?.id` trips preserve-manual-memoization.
  const { account, categories, excludedCategoryIds, limit, filters, query } =
    useMemo(() => {
      const parsed = parseFormConfig(effectiveConfig);
      const parsedAccount = parsed.account;
      const categoryIds = parsed.categoryIds ?? [];
      const parsedCategories = parsed.categories ?? [];
      const parsedExcluded = parsed.excludedCategoryIds ?? [];
      const parsedLimit = parsed.limit;
      const parsedFilters: FilterTransactionDto = {
        ...(parsedAccount?.id ? { accountId: parsedAccount.id } : {}),
        ...(categoryIds.length ? { category: categoryIds } : {}),
        ...(parsedExcluded.length
          ? { excludedCategoryIds: parsedExcluded }
          : {}),
        softDeleteScope: "ACTIVE",
      };
      const parsedQuery: QueryParam<TransactionDto> = {
        currentPage: 0,
        pageSize: parsedLimit,
        sortingBy: "date",
        sortingOrder: SortOrder.DESC,
      };
      return {
        account: parsedAccount,
        categoryIds,
        categories: parsedCategories,
        excludedCategoryIds: parsedExcluded,
        limit: parsedLimit,
        filters: parsedFilters,
        query: parsedQuery,
      };
    }, [effectiveConfig]);

  const normalizedFilters = useMemo(
    () => normalizeListFilters(filters) as FilterTransactionDto,
    [filters],
  );

  const { data, isLoading, error, refetch } = useQuery<TransactionDto[]>({
    queryKey: [
      ...TransactionsQueryKeys.all().queryKey,
      "lastTransactions",
      query,
      normalizedFilters,
    ],
    enabled: !!authAccount?.id,
    queryFn: async () => {
      const response = await manager.Transactions.get(query, normalizedFilters);
      return (response.items ?? []).slice(0, limit);
    },
  });

  const transactions = useMemo<TransactionDto[]>(() => data ?? [], [data]);

  // Prefill only the unambiguous: account if set, category only if exactly one.
  const addTransaction = useAddTransaction({
    account: account ?? null,
    categories: categories.length === 1 ? categories : [],
  });

  const recentTransactionsDialog = useDialog();

  return (
    <>
      <DashboardCard
        id={id}
        userId={user?.id ?? 0}
        title={title}
        config={effectiveConfig}
        className="last-transactions-card"
        onDelete={onDelete}
        dragHandleProps={dragHandleProps}
        headerActions={
          <>
            <IconButton
              onClick={() => addTransaction.openDialog()}
              icon={faPlus}
              data-tooltip-id="tooltip"
              data-tooltip-content={t("_pages:transactions.add")}
              aria-label={t("_pages:transactions.add")}
            />
            <IconButton
              onClick={recentTransactionsDialog.handleOpen}
              icon={faListUl}
              data-tooltip-id="tooltip"
              data-tooltip-content={t(
                "_pages:home.dashboard.recentTransactions.action",
              )}
              aria-label={t("_pages:home.dashboard.recentTransactions.action")}
            />
          </>
        }
        isBusy={isLoading}
        loadingOverlay={isLoading}
        parseFormConfig={parseFormConfig}
        formToDto={formToDto}
        configKeys={CONFIG_KEYS}
        onConfigSaved={(savedConfig) =>
          setConfigOverride({ baseConfig: config, savedConfig })
        }
        ConfigFormDialog={ConfigFormDialog}
        shouldShowActiveFiltersBadge={(formConfig) =>
          !!formConfig.showFiltersAsBadge
        }
        getActiveFiltersCount={getActiveFiltersCount}
        renderActiveFilters={({ formConfig, onSubmit }) => (
          <ActiveFilters
            account={formConfig.account}
            categories={formConfig.categories ?? []}
            excludedCategories={(categoriesCommon.data ?? [])
              .filter((category) =>
                (formConfig.excludedCategoryIds ?? []).includes(category.id),
              )
              .map((category) => ({
                ...category,
                name: getTransactionCategoryDisplayName(category, t),
              }))}
            clearExcludedCategories={() =>
              onSubmit({
                ...formConfig,
                excludedCategories: [],
                excludedCategoryIds: [],
              })
            }
            limit={formConfig.limit}
          />
        )}
      >
        {() =>
          error && !data ? (
            <QueryError error={error} compact onRetry={() => void refetch()} />
          ) : (
            <LastTransactionsList
              transactions={transactions}
              isLoading={isLoading}
              onClick={recentTransactionsDialog.handleOpen}
            />
          )
        }
      </DashboardCard>
      <AddTransactionDialog {...addTransaction} />
      <RecentTransactionsDialog
        open={recentTransactionsDialog.open}
        onClose={recentTransactionsDialog.handleClose}
        title={t("_pages:home.dashboard.recentTransactions.title")}
        filters={filters}
        excludedCategoryIds={excludedCategoryIds}
        enabled={!!authAccount?.id}
      />
    </>
  );
};
