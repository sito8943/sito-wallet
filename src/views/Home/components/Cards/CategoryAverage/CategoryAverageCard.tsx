import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";

// hooks
import { useTransactionCategoriesCommon } from "../../../../../hooks/queries/useTransactionCategoriesCommon";
import { useTransactionCategoryAverage } from "../../../../../hooks/queries/useTransactionCategoryAverage";

// components
import { Money, QueryError } from "components";
import { ConfigFormDialog } from "./ConfigFormDialog";
import { ActiveFilters } from "./ActiveFilters";
import { CategoryAverageBreakdown } from "./CategoryAverageBreakdown";
import { DashboardCard } from "../DashboardCard";
import { resolveCardConfig } from "../utils";

// lib
import {
  CategoryAverageGranularity,
  getTransactionCategoryDisplayName,
} from "lib";

// styles
import "../styles.css";
import "./styles.css";

// types
import type { CategoryAveragePropsType } from "./types";
import type { CardConfigOverrideType } from "../types";

// utils
import {
  formToDto,
  CONFIG_KEYS,
  getActiveFiltersCount,
  parseFormConfig,
  presetGranularity,
  presetToRange,
  resolvePreset,
} from "./utils";

export const CategoryAverageCard = (props: CategoryAveragePropsType) => {
  const { title, config, id, user, onDelete, dragHandleProps } = props;
  const { t } = useTranslation();
  const [configOverride, setConfigOverride] =
    useState<CardConfigOverrideType | null>(null);
  const effectiveConfig = resolveCardConfig(config, configOverride);

  const categoriesCommon = useTransactionCategoriesCommon();
  const {
    accountId,
    categoryIds,
    excludedCategoryIds,
    type,
    preset,
    currency,
  } = useMemo(() => {
    const parsed = parseFormConfig(effectiveConfig);
    return {
      accountId: parsed.account?.id,
      categoryIds: parsed.categoryIds ?? [],
      excludedCategoryIds: parsed.excludedCategoryIds ?? [],
      type: parsed.type,
      preset: resolvePreset(parsed.preset),
      currency: {
        name: parsed.account?.currency?.name ?? "",
        symbol: parsed.account?.currency?.symbol ?? "",
      },
    };
  }, [effectiveConfig]);

  const range = useMemo(() => presetToRange(preset), [preset]);
  const granularity = presetGranularity(preset);

  const { data, isLoading, isPlaceholderData, error, refetch } =
    useTransactionCategoryAverage({
      accountId,
      categoryIds,
      excludedCategoryIds,
      type,
      from: range.from,
      to: range.to,
      granularity,
    });

  const periodLabel = t(
    `_pages:home.dashboard.categoryAverage.period.${
      granularity === CategoryAverageGranularity.Week ? "week" : "month"
    }`,
  );

  const categories = useMemo(() => data?.categories ?? [], [data?.categories]);

  return (
    <DashboardCard
      id={id}
      userId={user?.id ?? 0}
      title={title}
      config={effectiveConfig}
      className="category-average-card"
      onDelete={onDelete}
      dragHandleProps={dragHandleProps}
      isBusy={isLoading}
      loadingOverlay={isLoading}
      isRefreshing={isPlaceholderData}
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
          type={formConfig.type}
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
          preset={resolvePreset(formConfig.preset)}
        />
      )}
    >
      {() => {
        if (error && !data)
          return (
            <QueryError error={error} compact onRetry={() => void refetch()} />
          );

        if (!isLoading && !data?.transactionCount)
          return (
            <p className="card-empty">
              {t("_pages:home.dashboard.categoryAverage.empty")}
            </p>
          );

        return (
          <div className="category-average-content">
            <p className="category-average-amount poppins">
              <Money
                amount={data?.averagePerPeriod}
                currency={currency}
                loading={isLoading}
              />
              <span className="category-average-period">/{periodLabel}</span>
            </p>
            <div className="category-average-stats">
              <span>
                {t("_pages:home.dashboard.categoryAverage.total", {
                  total: data?.total ?? 0,
                  symbol: currency.symbol,
                })}
              </span>
              <span>
                {t("_pages:home.dashboard.categoryAverage.periods", {
                  count: data?.periodCount ?? 0,
                })}
              </span>
              <span>
                {t("_pages:home.dashboard.categoryAverage.perTransaction", {
                  amount: data?.averagePerTransaction ?? 0,
                  symbol: currency.symbol,
                  count: data?.transactionCount ?? 0,
                })}
              </span>
            </div>
            {categories.length > 1 ? (
              <CategoryAverageBreakdown
                categories={categories}
                currencyName={currency.name}
                currencySymbol={currency.symbol}
                periodLabel={periodLabel}
              />
            ) : null}
          </div>
        );
      }}
    </DashboardCard>
  );
};
