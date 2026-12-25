import type { RewardsRounding } from "./RewardsRounding";

/** How a card earns points; enough to preview the points of a new transaction. */
export interface AccountRewardsRuleDto {
  spendUnit: number;
  pointsPerUnit: number;
  rounding: RewardsRounding;
  /** ISO date (YYYY-MM-DD). Only spends on/after it earn; absent = all. */
  startDate?: string | null;
  /** Categories (or groups) whose spends earn no points. */
  excludedCategoryIds?: number[] | null;
}
