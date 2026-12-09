/** Sets a month's income target; the backend updates the month's live one if it exists. */
export interface SetIncomeTargetDto {
  year: number;
  /** 1-12 */
  month: number;
  amount: number;
  currencyId: number;
}
