import type { DeleteDto } from "@sito/dashboard-app";

export interface UpdateCurrencyDto extends DeleteDto {
  name: string;
  symbol: string;
  description: string;
  /** Value of 1 unit in the base currency; null/absent = none. */
  exchangeRate?: number | null;
  userId: number;
}
