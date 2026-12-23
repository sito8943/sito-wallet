import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";

// icons
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faWarning } from "@fortawesome/free-solid-svg-icons";

// @sito/dashboard
import { classNames } from "@sito/dashboard";

// hooks
import { useMonthSummary, useTransactionCategoriesCommon } from "hooks";

// components
import { Money, QueryError } from "components";
import { ConfigFormDialog } from "./ConfigFormDialog";
import { ActiveFilters } from "./ActiveFilters";
import { MonthNavigator } from "./MonthNavigator";
import { PeriodChips } from "./PeriodChips";
import { SummarySection } from "./SummarySection";
import { AccountsBlock } from "./AccountsBlock";
import { WeeklyBars } from "./WeeklyBars";
import { DashboardCard } from "../DashboardCard";
import { resolveCardConfig } from "../utils";
import {
  isMonthValue,
  isPeriodValue,
  usePersistedCardState,
} from "../usePersistedCardState";

// lib
import type { MonthSummaryPeriod } from "lib";
import { getTransactionCategoryDisplayName } from "lib";

// styles
import "../styles.css";
import "./styles.css";

// types
import type { MonthSummaryMonthType, MonthSummaryPropsType } from "./types";
import type { CardConfigOverrideType } from "../types";

// utils
import {
  formToDto,
  CONFIG_KEYS,
  filterMonthSummarySections,
  getDefaultTitleKey,
  getActiveFiltersCount,
  getSelectedWeek,
  isCurrentOrFutureMonth,
  isViewEmpty,
  parseFormConfig,
  resolveMonth,
  shiftMonth,
  shouldShowWeeklyBars,
  toFilters,
} from "./utils";

export const MonthSummaryCard = (props: MonthSummaryPropsType) => {
  const { title, config, id, user, onDelete, dragHandleProps } = props;
  const { t, i18n } = useTranslation();
  const [configOverride, setConfigOverride] =
    useState<CardConfigOverrideType | null>(null);
  const effectiveConfig = resolveCardConfig(config, configOverride);

  const defaultTitle = useMemo(() => {
    const { view } = parseFormConfig(effectiveConfig);
    return t(
      `_pages:home.dashboard.monthSummary.defaultTitles.${getDefaultTitleKey(view)}`,
    );
  }, [effectiveConfig, t]);

  const {
    period: configPeriod,
    month: configMonth,
    showPeriodPicker,
    excludedCategoryIds,
  } = useMemo(() => parseFormConfig(effectiveConfig), [effectiveConfig]);

  // In-card picker state (kept across reloads); reset when the config values change.
  const configKey = `${configPeriod}|${configMonth}`;
  const [pickerMonth, setPickerMonth] =
    usePersistedCardState<MonthSummaryMonthType>(
      id,
      "month",
      configKey,
      () => resolveMonth(configMonth),
      isMonthValue,
    );
  const [pickerPeriod, setPickerPeriod] =
    usePersistedCardState<MonthSummaryPeriod>(
      id,
      "period",
      configKey,
      () => configPeriod,
      isPeriodValue,
    );

  const period = showPeriodPicker ? pickerPeriod : configPeriod;
  const filters = useMemo(
    () =>
      toFilters(
        showPeriodPicker ? pickerMonth : resolveMonth(configMonth),
        period,
        excludedCategoryIds,
      ),
    [showPeriodPicker, pickerMonth, configMonth, period, excludedCategoryIds],
  );
  const { data, isLoading, error } = useMonthSummary(filters);
  const transactionCategories = useTransactionCategoriesCommon();
  const getCategoryNames = (ids: number[]): string[] =>
    (transactionCategories.data ?? [])
      .filter((category) => ids.includes(category.id))
      .map((category) => getTransactionCategoryDisplayName(category, t));

  return (
    <DashboardCard
      id={id}
      userId={user?.id ?? 0}
      title={title}
      defaultTitle={defaultTitle}
      config={effectiveConfig}
      className="month-summary-card"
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
          groupNames={getCategoryNames(formConfig.groupIds)}
          categoryNames={getCategoryNames(formConfig.categoryIds)}
          excludedCategories={(transactionCategories.data ?? [])
            .filter((category) =>
              formConfig.excludedCategoryIds.includes(category.id),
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
          accountsInOwnCurrency={formConfig.accountsInOwnCurrency}
          view={formConfig.view}
          period={formConfig.period}
          month={formConfig.month}
          hidePeriod={formConfig.showPeriodPicker}
        />
      )}
    >
      {({ formConfig }) => (
        <div className="month-summary-content">
          {formConfig.showPeriodPicker && (
            <>
              <MonthNavigator
                value={pickerMonth}
                locale={i18n.language}
                canGoNext={!isCurrentOrFutureMonth(pickerMonth)}
                onPrevious={() => setPickerMonth(shiftMonth(pickerMonth, -1))}
                onNext={() => setPickerMonth(shiftMonth(pickerMonth, 1))}
              />
              <PeriodChips value={pickerPeriod} onChange={setPickerPeriod} />
            </>
          )}
          {error ? (
            <QueryError error={error} compact />
          ) : !data ? null : isViewEmpty(data, formConfig) ? (
            <p className="card-empty">
              {t("_pages:home.dashboard.monthSummary.empty")}
            </p>
          ) : (
            <>
              {!data.baseCurrency && (
                <p className="month-summary-notice">
                  <FontAwesomeIcon icon={faWarning} />
                  {t("_pages:home.dashboard.monthSummary.noBaseCurrency")}
                </p>
              )}
              {data.missingRateCurrencyIds.length > 0 && (
                <p className="month-summary-notice">
                  <FontAwesomeIcon icon={faWarning} />
                  {t("_pages:home.dashboard.monthSummary.missingRates")}
                </p>
              )}
              {formConfig.view === "CATEGORIES" && (
                <SummarySection
                  section={filterMonthSummarySections(data, formConfig)}
                  currency={data.baseCurrency}
                  showBudget
                />
              )}
              {formConfig.view === "FULL" && (
                <>
                  <SummarySection
                    title={t(
                      "_pages:home.dashboard.monthSummary.sections.income",
                    )}
                    section={data.income}
                    currency={data.baseCurrency}
                  />
                  <SummarySection
                    title={t(
                      "_pages:home.dashboard.monthSummary.sections.allocations",
                    )}
                    section={data.allocations}
                    currency={data.baseCurrency}
                  />
                  <SummarySection
                    title={t(
                      "_pages:home.dashboard.monthSummary.sections.expenses",
                    )}
                    section={data.expenses}
                    currency={data.baseCurrency}
                    showBudget
                  />
                  <dl className="month-summary-totals">
                    <div className="month-summary-total-row">
                      <dt>
                        {t("_pages:home.dashboard.monthSummary.available")}
                      </dt>
                      <dd
                        className={classNames(
                          "poppins",
                          data.available < 0 && "month-summary-negative",
                        )}
                      >
                        <Money
                          amount={Math.abs(data.available)}
                          currency={data.baseCurrency}
                        />
                      </dd>
                    </div>
                    <div className="month-summary-total-row">
                      <dt>{t("_pages:home.dashboard.monthSummary.profit")}</dt>
                      <dd
                        className={classNames(
                          "poppins",
                          data.profit < 0
                            ? "month-summary-negative"
                            : "month-summary-positive",
                        )}
                      >
                        <Money
                          amount={Math.abs(data.profit)}
                          currency={data.baseCurrency}
                        />
                      </dd>
                    </div>
                  </dl>
                </>
              )}
              {formConfig.view === "FULL" && (
                <AccountsBlock
                  data={data}
                  ownCurrency={formConfig.accountsInOwnCurrency}
                />
              )}
              {formConfig.view === "FULL" &&
                shouldShowWeeklyBars(period, data.weeklyExpenses) && (
                  <WeeklyBars
                    values={data.weeklyExpenses}
                    selectedWeek={getSelectedWeek(period)}
                  />
                )}
            </>
          )}
        </div>
      )}
    </DashboardCard>
  );
};
