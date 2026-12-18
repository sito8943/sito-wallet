import type { TransactionType } from "lib";
import type { TransactionTypeResumeTime } from "./TransactionTypeResumeTime";

export interface FilterTransactionTypeResumeDto {
  accountId?: number;
  /** Several accounts (same currency); wins over accountId when non-empty. */
  accountIds?: number[];
  type?: TransactionType;
  time?: TransactionTypeResumeTime;
  excludedCategoryIds?: number[];
}
