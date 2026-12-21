import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";

// hooks
import { useMonthFlow } from "hooks";
import { useAccountsCommon } from "../../../../../hooks/queries/useAccountsCommon";
import { useTransactionCategoriesCommon } from "../../../../../hooks/queries/useTransactionCategoriesCommon";

// lib
import { getTransactionCategoryDisplayName } from "lib";

// components
import { QueryError } from "components";
import { ActiveFilters } from "./ActiveFilters";
import { ConfigFormDialog } from "./ConfigFormDialog";
import { MonthFlowChart } from "./MonthFlowChart";
import { MonthFlowTable } from "./MonthFlowTable";
import { MonthNavigator } from "../MonthSummary/MonthNavigator";
import { DashboardCard } from "../DashboardCard";
import { resolveCardConfig } from "../utils";
import { useCardMonth } from "../useCardMonth";

// constants
import { MONTH_FLOW_KEY } from "./constants";

// styles
import "../styles.css";
import "./styles.css";

// types
import type { MonthFlowPropsType } from "./types";
import type { CardConfigOverrideType } from "../types";

// utils
import {
  CONFIG_KEYS,
  formToDto,
  getActiveFiltersCount,
  isEmptyFlow,
  parseFormConfig,
} from "./utils";

const SUMMARY_KEY = "_pages:home.dashboard.monthSummary";

export const MonthFlowCard = (props: MonthFlowPropsType) => {
  const { title, config, id, user, onDelete, dragHandleProps } = props;
  const { t, i18n } = useTranslation();
  const [configOverride, setConfigOverride] =
    useState<CardConfigOverrideType | null>(null);
  const effectiveConfig = resolveCardConfig(config, configOverride);

  const {
    month: configMonth,
    showMonthPicker,
    months,
    accountIds,
    excludedCategoryIds,
  } = useMemo(() => parseFormConfig(effectiveConfig), [effectiveConfig]);
  const { filters, navigator } = useCardMonth(id, configMonth, showMonthPicker);

  // One request for the whole window (the server sums each month)
  const flowFilters = useMemo(
    () => ({
      year: filters.year,
      month: filters.month,
      months,
      accountIds,
      excludedCategoryIds,
    }),
    [filters.year, filters.month, months, accountIds, excludedCategoryIds],
  );
  const { data, isLoading, error } = useMonthFlow(flowFilters);

  const accountsCommon = useAccountsCommon();
  const categoriesCommon = useTransactionCategoriesCommon();

  return (
    <DashboardCard
      id={id}
      userId={user?.id ?? 0}
      title={title}
      defaultTitle={t("_pages:home.dashboard.defaultTitles.monthFlow")}
      config={effectiveConfig}
      className="month-flow-card"
      onDelete={onDelete}
      dragHandleProps={dragHandleProps}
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
          accounts={(accountsCommon.data ?? []).filter((account) =>
            formConfig.accountIds.includes(account.id),
          )}
          excludedCategories={(categoriesCommon.data ?? [])
            .filter((category) =>
              formConfig.excludedCategoryIds.includes(category.id),
            )
            .map((category) => ({
              ...category,
              name: getTransactionCategoryDisplayName(category, t),
            }))}
          clearAccounts={() =>
            onSubmit({ ...formConfig, accounts: [], accountIds: [] })
          }
          clearExcludedCategories={() =>
            onSubmit({
              ...formConfig,
              excludedCategories: [],
              excludedCategoryIds: [],
            })
          }
        />
      )}
    >
      {({ formConfig }) => (
        <div className="month-flow-content">
          {formConfig.showMonthPicker && (
            <MonthNavigator {...navigator} locale={i18n.language} />
          )}
          {error ? (
            <QueryError error={error} compact />
          ) : !data ? null : isEmptyFlow(data.months) ? (
            <p className="card-empty">{t(`${MONTH_FLOW_KEY}.empty`)}</p>
          ) : (
            <>
              <MonthFlowChart
                months={data.months}
                currency={data.baseCurrency}
              />
              <div className="month-flow-table-wrap">
                <MonthFlowTable
                  months={data.months}
                  currency={data.baseCurrency}
                  showSavingsRate={formConfig.showSavingsRate}
                  showSpendingRate={formConfig.showSpendingRate}
                />
              </div>
              <p className="month-flow-note">
                {t(`${MONTH_FLOW_KEY}.note`)}
                {data.missingRateCurrencyIds.length > 0 &&
                  ` ${t(`${SUMMARY_KEY}.missingRates`)}`}
              </p>
            </>
          )}
        </div>
      )}
    </DashboardCard>
  );
};
