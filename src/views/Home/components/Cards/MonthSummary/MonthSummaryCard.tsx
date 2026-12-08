import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";

// icons
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faWarning } from "@fortawesome/free-solid-svg-icons";

// @sito/dashboard-app
import { classNames } from "@sito/dashboard-app";

// hooks
import { useMonthSummary } from "hooks";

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

// lib
import { MonthSummaryPeriod } from "lib";

// styles
import "../styles.css";
import "./styles.css";

// types
import type { MonthSummaryMonthType, MonthSummaryPropsType } from "./types";
import type { CardConfigOverrideType } from "../types";

// constants
import { DEFAULT_MONTH_SUMMARY_PERIOD } from "./constants";

// utils
import {
  formToDto,
  CONFIG_KEYS,
  filterMonthSummarySections,
  getDefaultTitleKey,
  getActiveFiltersCount,
  getCurrentMonth,
  getSelectedWeek,
  isCurrentOrFutureMonth,
  isViewEmpty,
  parseFormConfig,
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

  // In-card navigation state; not persisted in the card config.
  const [month, setMonth] = useState<MonthSummaryMonthType>(getCurrentMonth);
  const [period, setPeriod] = useState<MonthSummaryPeriod>(
    DEFAULT_MONTH_SUMMARY_PERIOD,
  );

  const defaultTitle = useMemo(() => {
    const { view, section } = parseFormConfig(effectiveConfig);
    return t(
      `_pages:home.dashboard.monthSummary.defaultTitles.${getDefaultTitleKey(view, section)}`,
    );
  }, [effectiveConfig, t]);

  const filters = useMemo(() => toFilters(month, period), [month, period]);
  const { data, isLoading, error } = useMonthSummary(filters);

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
      renderActiveFilters={({ formConfig }) => (
        <ActiveFilters
          accountsInOwnCurrency={formConfig.accountsInOwnCurrency}
          view={formConfig.view}
        />
      )}
    >
      {({ formConfig }) => (
        <div className="month-summary-content">
          <MonthNavigator
            value={month}
            locale={i18n.language}
            canGoNext={!isCurrentOrFutureMonth(month)}
            onPrevious={() => setMonth((value) => shiftMonth(value, -1))}
            onNext={() => setMonth((value) => shiftMonth(value, 1))}
          />
          <PeriodChips value={period} onChange={setPeriod} />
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
              {formConfig.view === "CATEGORIES" &&
                filterMonthSummarySections(
                  data,
                  formConfig.section,
                  formConfig.categoryIds,
                ).map(({ key, section }) => (
                  <SummarySection
                    key={key}
                    title={t(
                      `_pages:home.dashboard.monthSummary.sections.${key.toLowerCase()}`,
                    )}
                    section={section}
                    currency={data.baseCurrency}
                    showBudget={key === "EXPENSES"}
                  />
                ))}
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
              {formConfig.view !== "CATEGORIES" && (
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
