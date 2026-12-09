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

export const CONFIG_KEYS = ["month", "showMonthPicker", "months"] as const;

export const formToDto = (
  data: MonthFlowFormType,
): UpdateDashboardCardConfigDto => ({
  userId: data.userId,
  id: data.id,
  config: JSON.stringify({
    month: normalizeMonthChoice(data.month),
    showMonthPicker: !!data.showMonthPicker,
    months: normalizeWindow(data.months),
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
    }),
  );

export const getActiveFiltersCount = (formConfig: MonthFlowFormType): number =>
  (formConfig.month !== defaultConfig.month ? 1 : 0) +
  (formConfig.months !== defaultConfig.months ? 1 : 0);
