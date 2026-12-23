import type { RangeValue } from "@sito/dashboard-app";

// types
import type { BaseFilterDto } from "@sito/dashboard-app";
import type { TransactionType } from "lib";

export interface FilterTransactionDto extends BaseFilterDto {
  accountId?: number;
  /** Several accounts: serialized as repeated `account==` filters. */
  account?: number[];
  amount?: number;
  auto?: boolean | string;
  category?: number[];
  /** Categories (or groups, with their children) left out. Sent as repeated
   * `excludedCategoryIds` params, outside the `filters` expression. */
  excludedCategoryIds?: number[];
  userId?: number;
  date?: RangeValue<string>;
  currencyId?: number;
  type?: TransactionType;
  description?: string;
  /** Transactions with at least one line of this product. */
  productId?: number;
  purchaseProviderId?: number;
}
