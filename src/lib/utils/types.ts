/** Options accepted by `formatAmount` (grouping and min decimals are fixed). */
export type AmountFormatOptions = Omit<
  Intl.NumberFormatOptions,
  "useGrouping" | "minimumFractionDigits" | "notation" | "compactDisplay"
> & {
  /**
   * For tight spaces: from 1000 up the amount is shortened ("1.2K", "3,4 M");
   * below 1000 it stays exact, with cents.
   */
  compact?: boolean;
};
