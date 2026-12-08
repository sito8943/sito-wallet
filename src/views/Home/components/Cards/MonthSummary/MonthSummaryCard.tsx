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
import { SummarySection } from "./SummarySection";
import { AccountsBlock } from "./AccountsBlock";
import { WeeklyBars } from "./WeeklyBars";
import { DashboardCard } from "../DashboardCard";
import { resolveCardConfig } from "../utils";

// styles
import "../styles.css";
import "./styles.css";

// types
import type { MonthSummaryPropsType } from "./types";
import type { CardConfigOverrideType } from "../types";

// utils
import {
  formToDto,
  CONFIG_KEYS,
  filterMonthSummarySections,
  getDefaultTitleKey,
  getActiveFiltersCount,
  getSelectedWeek,
  isViewEmpty,
  parseFormConfig,
  resolveMonth,
  shouldShowWeeklyBars,
  toFilters,
} from "./utils";

export const MonthSummaryCard = (props: MonthSummaryPropsType) => {
  const { title, config, id, user, onDelete, dragHandleProps } = props;
  const { t } = useTranslation();
  const [configOverride, setConfigOverride] =
    useState<CardConfigOverrideType | null>(null);
  const effectiveConfig = resolveCardConfig(config, configOverride);

  const defaultTitle = useMemo(() => {
    const { view, section } = parseFormConfig(effectiveConfig);
    return t(
      `_pages:home.dashboard.monthSummary.defaultTitles.${getDefaultTitleKey(view, section)}`,
    );
  }, [effectiveConfig, t]);

  const { period, month } = useMemo(
    () => parseFormConfig(effectiveConfig),
    [effectiveConfig],
  );
  const filters = useMemo(
    () => toFilters(resolveMonth(month), period),
    [month, period],
  );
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
          period={formConfig.period}
          month={formConfig.month}
        />
      )}
    >
      {({ formConfig }) => (
        <div className="month-summary-content">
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
