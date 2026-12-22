import type {
  CommonTransactionCategoryDto,
  MonthFlowMonthDto,
  UpdateDashboardCardConfigDto,
} from "lib";
import { TransactionType } from "lib";

import {
  MONTH_FLOW_MAX_CATEGORIES,
  MONTH_FLOW_WINDOWS,
  defaultConfig,
} from "./constants";
import type { MonthFlowCategoryColumnType, MonthFlowFormType } from "./types";
import { parseCardConfig } from "../utils";
import { normalizeMonthChoice } from "../MonthSummary/utils";

/** "2026-03": the month format the chart label helpers read. */
export const monthKeyOf = (flow: Pick<MonthFlowMonthDto, "year" | "month">) =>
  `${flow.year}-${String(flow.month).padStart(2, "0")}`;

/** No month moved any money: the card shows a message, not empty bars. */
export const isEmptyFlow = (
  months: MonthFlowMonthDto[],
  byType = true,
): boolean =>
  months.every((flow) =>
    byType
      ? Math.round(flow.income * 100) === 0 &&
        Math.round(flow.allocations * 100) === 0 &&
        Math.round(flow.expenses * 100) === 0
      : (flow.categories ?? []).every(
          (item) => Math.round(item.amount * 100) === 0,
        ),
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

/**
 * Valid ids, deduped, in the user's order (the order is the column order),
 * capped at the by-category maximum.
 */
export const normalizeCategoryIds = (value: unknown): number[] =>
  Array.isArray(value)
    ? [
        ...new Set(
          value.map(Number).filter((id) => Number.isInteger(id) && id > 0),
        ),
      ].slice(0, MONTH_FLOW_MAX_CATEGORIES)
    : [];

/** Same ids in the same order. */
export const haveSameOrderedIds = (left: number[], right: number[]): boolean =>
  left.length === right.length && left.every((id, i) => id === right[i]);

/**
 * The one place that maps the server's category `type` to in/out. Accepts the
 * numeric enum (1 = In) and its name ("In"/"IN") in case it comes as text.
 */
export const isIncomeType = (type: unknown): boolean =>
  type === TransactionType.In ||
  (typeof type === "string" && type.toUpperCase() === "IN");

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

/** All money out of the month (OUT type): allocations + expenses. */
export const getOutflow = (
  flow: Pick<MonthFlowMonthDto, "allocations" | "expenses">,
): number => flow.allocations + flow.expenses;

/** expenses / income * 100; null when there was no income to compare to. */
export const getSpendingRate = (
  flow: Pick<MonthFlowMonthDto, "income" | "expenses">,
): number | null =>
  Math.round(flow.income * 100) === 0
    ? null
    : (flow.expenses / flow.income) * 100;

const sumRounded = (values: number[]) =>
  values.reduce((total, value) => total + value, 0);

/** Amount of one picked item in a month (0 when the server left it out). */
export const getCategoryAmount = (
  flow: Pick<MonthFlowMonthDto, "categories">,
  categoryId: number,
): number =>
  (flow.categories ?? []).find((item) => item.categoryId === categoryId)
    ?.amount ?? 0;

type CategoryFlowFields = Pick<
  MonthFlowMonthDto,
  "categories" | "categoryIncome" | "categoryOutflow" | "categoryProfit"
>;

/**
 * Money in of the picked items. The server counts a transaction once even
 * when it is in several columns; Σ IN items only for an older server.
 */
export const getCategoryIncome = (flow: CategoryFlowFields): number =>
  flow.categoryIncome ??
  sumRounded(
    (flow.categories ?? [])
      .filter((item) => isIncomeType(item.type))
      .map((item) => item.amount),
  );

/** Money out of the picked items, each transaction once (see getCategoryIncome). */
export const getCategoryOutflow = (flow: CategoryFlowFields): number =>
  flow.categoryOutflow ??
  sumRounded(
    (flow.categories ?? [])
      .filter((item) => !isIncomeType(item.type))
      .map((item) => item.amount),
  );

/** Money in − money out of the picked items, each transaction once. */
export const getCategoryProfit = (flow: CategoryFlowFields): number =>
  flow.categoryProfit ?? getCategoryIncome(flow) - getCategoryOutflow(flow);

/** Some month has a transaction in more than one column. */
export const hasCategoryOverlap = (months: MonthFlowMonthDto[]): boolean =>
  months.some((flow) => !!flow.categoryOverlap);

/** profit / ΣIN * 100; null when ΣIN rounds to 0. */
export const getCategorySavingsRate = (
  flow: CategoryFlowFields,
): number | null =>
  getSavingsRate({
    income: getCategoryIncome(flow),
    profit: getCategoryProfit(flow),
  });

/** ΣOUT / ΣIN * 100; null when ΣIN rounds to 0. */
export const getCategorySpendingRate = (
  flow: CategoryFlowFields,
): number | null =>
  getSpendingRate({
    income: getCategoryIncome(flow),
    expenses: getCategoryOutflow(flow),
  });

/** By-category columns, in the order the user picked them. */
export const getCategoryColumns = (
  categoryIds: number[],
  categories: Pick<CommonTransactionCategoryDto, "id" | "name" | "color">[],
  months: MonthFlowMonthDto[],
): MonthFlowCategoryColumnType[] =>
  categoryIds.map((categoryId) => {
    const category = categories.find((item) => item.id === categoryId);
    const item = months
      .flatMap((flow) => flow.categories ?? [])
      .find((entry) => entry.categoryId === categoryId);
    return {
      categoryId,
      label: category?.name ?? `#${categoryId}`,
      color: category?.color ?? null,
      isIncome: isIncomeType(item?.type),
    };
  });

/** Column totals of the in/out table (the profit is the sum of the profits). */
export const getFlowTotals = (months: MonthFlowMonthDto[]) => ({
  income: sumRounded(months.map((flow) => flow.income)),
  outflow: sumRounded(months.map(getOutflow)),
  profit: sumRounded(months.map((flow) => flow.profit)),
});

/** Column totals of the by-category table. */
export const getCategoryTotals = (
  months: MonthFlowMonthDto[],
  categoryIds: number[],
) => ({
  byCategory: Object.fromEntries(
    categoryIds.map((categoryId) => [
      categoryId,
      sumRounded(months.map((flow) => getCategoryAmount(flow, categoryId))),
    ]),
  ) as Record<number, number>,
  profit: sumRounded(months.map(getCategoryProfit)),
});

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
  "byType",
  "categoryIds",
  "showTotals",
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
    byType: !!data.byType,
    categoryIds: normalizeCategoryIds(data.categoryIds),
    showTotals: !!data.showTotals,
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
      byType:
        typeof parsed.byType === "boolean"
          ? parsed.byType
          : defaultConfig.byType,
      categories: [],
      categoryIds: normalizeCategoryIds(parsed.categoryIds),
      showTotals: !!parsed.showTotals,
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
  (!formConfig.byType
    ? (formConfig.categoryIds?.length ?? 0) > 0
      ? 1
      : 0
    : (formConfig.excludedCategoryIds?.length ?? 0) > 0
      ? 1
      : 0);
