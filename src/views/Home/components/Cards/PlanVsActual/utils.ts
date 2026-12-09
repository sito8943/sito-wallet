import type { MonthSummaryDto, UpdateDashboardCardConfigDto } from "lib";

import { defaultConfig } from "./constants";
import type {
  PlanVsActualChartType,
  PlanVsActualFormType,
  PlanVsActualRowType,
} from "./types";
import { parseCardConfig } from "../utils";
import { normalizeMonthChoice } from "../MonthSummary/utils";
import { planLinesOf } from "../../../sections/QuickActions/PlanTargets/utils";

/**
 * Config keys this card owns; other stored keys survive a save (mergeCardConfig).
 */
export const CONFIG_KEYS = ["month", "showMonthPicker"] as const;

export const formToDto = (
  data: PlanVsActualFormType,
): UpdateDashboardCardConfigDto => ({
  userId: data.userId,
  id: data.id,
  config: JSON.stringify({
    month: normalizeMonthChoice(data.month),
    showMonthPicker: !!data.showMonthPicker,
  }),
});

export const parseFormConfig = (cfg?: string | null): PlanVsActualFormType =>
  parseCardConfig<Partial<PlanVsActualFormType>, PlanVsActualFormType>(
    cfg,
    defaultConfig,
    (parsed) => ({
      month: normalizeMonthChoice(parsed.month),
      showMonthPicker:
        typeof parsed.showMonthPicker === "boolean"
          ? parsed.showMonthPicker
          : defaultConfig.showMonthPicker,
    }),
  );

export const getActiveFiltersCount = (
  formConfig: PlanVsActualFormType,
): number => (formConfig.month !== defaultConfig.month ? 1 : 0);

/**
 * The plan lines with a target percent, in the plan's order, against their
 * real share of the income. Same rules as the phone's "Real contra objetivo".
 */
export const planVsActualOf = (
  summary: MonthSummaryDto,
): PlanVsActualChartType => {
  const targeted = planLinesOf(summary).filter(
    (line) => line.budgetPercent != null,
  );
  if (!targeted.length) return { state: "noTargets" };
  if (summary.income.total === 0) return { state: "noIncome" };

  const rows = targeted.flatMap<PlanVsActualRowType>((line) =>
    line.actualPercent == null || line.budgetPercent == null
      ? []
      : [
          {
            key: line.key,
            kind: line.kind,
            name: line.name,
            amount: line.real,
            actualPercent: line.actualPercent,
            targetPercent: line.budgetPercent,
            over: line.actualPercent > line.budgetPercent,
          },
        ],
  );
  if (!rows.length) return { state: "noIncome" };

  const scale = Math.max(
    ...rows.map((row) => Math.max(row.actualPercent, row.targetPercent)),
  );
  return { state: "rows", rows, scale };
};

/** Position on the bar (0-100) of `value` against the chart's scale. */
export const barPercent = (value: number, scale: number): number =>
  scale > 0 ? Math.min(100, Math.max(0, (value * 100) / scale)) : 0;
