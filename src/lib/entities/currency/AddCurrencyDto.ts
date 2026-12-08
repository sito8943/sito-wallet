export interface AddCurrencyDto {
  name: string;
  symbol: string;
  description: string;
  /** Value of 1 unit in the base currency; null/absent = none. */
  exchangeRate?: number | null;
  userId: number;
}
