import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";

// hooks
import { useMonthSummary } from "hooks";

// components
import { QueryError } from "components";
import { ConfigFormDialog } from "./ConfigFormDialog";
import { PlanVsActualBar } from "./PlanVsActualBar";
import { MonthNavigator } from "../MonthSummary/MonthNavigator";
import { DashboardCard } from "../DashboardCard";
import { resolveCardConfig } from "../utils";

// lib
import { MonthSummaryPeriod } from "lib";

// constants
import { PLAN_VS_ACTUAL_KEY } from "./constants";

// styles
import "../styles.css";
import "../MonthSummary/styles.css";
import "./styles.css";

// types
import type { MonthSummaryMonthType } from "../MonthSummary/types";
import type { PlanVsActualPropsType } from "./types";
import type { CardConfigOverrideType } from "../types";

// utils
import {
  isCurrentOrFutureMonth,
  resolveMonth,
  shiftMonth,
  toFilters,
} from "../MonthSummary/utils";
import {
  CONFIG_KEYS,
  formToDto,
  getActiveFiltersCount,
  parseFormConfig,
  planVsActualOf,
} from "./utils";

export const PlanVsActualCard = (props: PlanVsActualPropsType) => {
  const { title, config, id, user, onDelete, dragHandleProps } = props;
  const { t, i18n } = useTranslation();
  const [configOverride, setConfigOverride] =
    useState<CardConfigOverrideType | null>(null);
  const effectiveConfig = resolveCardConfig(config, configOverride);

  const { month: configMonth, showMonthPicker } = useMemo(
    () => parseFormConfig(effectiveConfig),
    [effectiveConfig],
  );

  // In-card month (not persisted); reset when the config month changes.
  const [pickerKey, setPickerKey] = useState(configMonth);
  const [pickerMonth, setPickerMonth] = useState<MonthSummaryMonthType>(() =>
    resolveMonth(configMonth),
  );
  if (pickerKey !== configMonth) {
    setPickerKey(configMonth);
    setPickerMonth(resolveMonth(configMonth));
  }

  const filters = useMemo(
    () =>
      toFilters(
        showMonthPicker ? pickerMonth : resolveMonth(configMonth),
        MonthSummaryPeriod.Month,
      ),
    [showMonthPicker, pickerMonth, configMonth],
  );
  // Same request as the month summary card and the monthly finances dialog
  const { data, isLoading, error } = useMonthSummary(filters, {
    keepPrevious: true,
  });
  const chart = useMemo(() => (data ? planVsActualOf(data) : null), [data]);

  return (
    <DashboardCard
      id={id}
      userId={user?.id ?? 0}
      title={title}
      defaultTitle={t("_pages:home.dashboard.defaultTitles.planVsActual")}
      config={effectiveConfig}
      className="plan-vs-actual-card"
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
      getActiveFiltersCount={getActiveFiltersCount}
    >
      {({ formConfig }) => (
        <div className="plan-vs-actual-content">
          {formConfig.showMonthPicker && (
            <MonthNavigator
              value={pickerMonth}
              locale={i18n.language}
              canGoNext={!isCurrentOrFutureMonth(pickerMonth)}
              onPrevious={() => setPickerMonth((v) => shiftMonth(v, -1))}
              onNext={() => setPickerMonth((v) => shiftMonth(v, 1))}
            />
          )}
          {error ? (
            <QueryError error={error} compact />
          ) : !chart ? null : chart.state === "rows" ? (
            <ul className="plan-vs-actual-rows">
              {chart.rows.map((row) => (
                <PlanVsActualBar
                  key={row.key}
                  row={row}
                  scale={chart.scale}
                  currency={data?.baseCurrency ?? null}
                />
              ))}
            </ul>
          ) : (
            <p className="card-empty">
              {t(`${PLAN_VS_ACTUAL_KEY}.empty.${chart.state}`)}
            </p>
          )}
        </div>
      )}
    </DashboardCard>
  );
};
