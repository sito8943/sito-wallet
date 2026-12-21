import type { MonthFlowMonthDto, UpdateDashboardCardConfigDto } from "lib";

import { MONTH_FLOW_WINDOWS, defaultConfig } from "./constants";
import type { MonthFlowFormType } from "./types";
import { parseCardConfig } from "../utils";
import { normalizeMonthChoice } from "../MonthSummary/utils";

/** "2026-03": the month format the chart label helpers read. */
export const monthKeyOf = (flow: Pick<MonthFlowMonthDto, "year" | "month">) =>
  `${flow.year}-${String(flow.month).padStart(2, "0")}`;

/** No month moved any money: the card shows a message, not empty bars. */
export const isEmptyFlow = (months: MonthFlowMonthDto[]): boolean =>
  months.every(
    (flow) =>
      Math.round(flow.income * 100) === 0 &&
      Math.round(flow.allocations * 100) === 0 &&
      Math.round(flow.expenses * 100) === 0,
  );

export const normalizeWindow = (value: unknown): number => {
  const parsed = Number(value);
  return (MONTH_FLOW_WINDOWS as readonly number[]).includes(parsed)
    ? parsed
    : defaultConfig.months;
};

/** Valid ids only, deduped and sorted so the query key stays stable. */
export const normalizeIds = (value: unknown): number[] =>
  Array.isArray(value)
    ? [
        ...new Set(
          value.map(Number).filter((id) => Number.isInteger(id) && id > 0),
        ),
      ].sort((left, right) => left - right)
    : [];

/** Same ids, whatever the order. */
export const haveSameIds = (left: number[], right: number[]): boolean =>
  left.length === right.length &&
  new Set(left).size === left.length &&
  left.every((id) => right.includes(id));

/** profit / income * 100; null when there was no income to compare to. */
export const getSavingsRate = (
  flow: Pick<MonthFlowMonthDto, "income" | "profit">,
): number | null =>
  Math.round(flow.income * 100) === 0
    ? null
    : (flow.profit / flow.income) * 100;

/** expenses / income * 100; null when there was no income to compare to. */
export const getSpendingRate = (
  flow: Pick<MonthFlowMonthDto, "income" | "expenses">,
): number | null =>
  Math.round(flow.income * 100) === 0
    ? null
    : (flow.expenses / flow.income) * 100;

export const formatRate = (rate: number | null, locale: string) =>
  rate === null
    ? "—"
    : `${new Intl.NumberFormat(locale, {
        minimumFractionDigits: 1,
        maximumFractionDigits: 1,
      }).format(rate)}%`;

export const CONFIG_KEYS = [
  "month",
  "showMonthPicker",
  "months",
  "accountIds",
  "excludedCategoryIds",
  "showFiltersAsBadge",
  "showSavingsRate",
  "showSpendingRate",
] as const;

export const formToDto = (
  data: MonthFlowFormType,
): UpdateDashboardCardConfigDto => ({
  userId: data.userId,
  id: data.id,
  config: JSON.stringify({
    month: normalizeMonthChoice(data.month),
    showMonthPicker: !!data.showMonthPicker,
    months: normalizeWindow(data.months),
    accountIds: normalizeIds(data.accountIds),
    excludedCategoryIds: normalizeIds(data.excludedCategoryIds),
    showFiltersAsBadge: !!data.showFiltersAsBadge,
    showSavingsRate: !!data.showSavingsRate,
    showSpendingRate: !!data.showSpendingRate,
  }),
});

export const parseFormConfig = (cfg?: string | null): MonthFlowFormType =>
  parseCardConfig<Partial<MonthFlowFormType>, MonthFlowFormType>(
    cfg,
    defaultConfig,
    (parsed) => ({
      month: normalizeMonthChoice(parsed.month),
      showMonthPicker:
        typeof parsed.showMonthPicker === "boolean"
          ? parsed.showMonthPicker
          : defaultConfig.showMonthPicker,
      months: normalizeWindow(parsed.months),
      accounts: [],
      accountIds: normalizeIds(parsed.accountIds),
      excludedCategories: [],
      excludedCategoryIds: normalizeIds(parsed.excludedCategoryIds),
      showFiltersAsBadge: !!parsed.showFiltersAsBadge,
      showSavingsRate:
        typeof parsed.showSavingsRate === "boolean"
          ? parsed.showSavingsRate
          : defaultConfig.showSavingsRate,
      showSpendingRate:
        typeof parsed.showSpendingRate === "boolean"
          ? parsed.showSpendingRate
          : defaultConfig.showSpendingRate,
    }),
  );

export const getActiveFiltersCount = (formConfig: MonthFlowFormType): number =>
  (formConfig.month !== defaultConfig.month ? 1 : 0) +
  (formConfig.months !== defaultConfig.months ? 1 : 0) +
  ((formConfig.accountIds?.length ?? 0) > 0 ? 1 : 0) +
  ((formConfig.excludedCategoryIds?.length ?? 0) > 0 ? 1 : 0);
