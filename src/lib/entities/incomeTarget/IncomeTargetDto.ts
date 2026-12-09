/** Income the user expects in a month; the plan targets derive from it. */
export interface IncomeTargetDto {
  id: number;
  year: number;
  /** 1-12 */
  month: number;
  amount: number;
  currency: { id: number; name: string; symbol: string } | null;
}
