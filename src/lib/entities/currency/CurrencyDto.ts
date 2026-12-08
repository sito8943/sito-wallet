import type { BaseEntityDto, CommonUserDto } from "@sito/dashboard-app";

export interface CurrencyDto extends BaseEntityDto {
  name: string;
  symbol: string;
  description: string;
  /** Value of 1 unit in the user's base currency; null when unset. */
  exchangeRate?: number | null;
  user: CommonUserDto | null;
}
