import type { TransactionType } from "lib";
import type { DeleteDto } from "@sito/dashboard-app";

export interface UpdateTransactionCategoryDto extends DeleteDto {
  name: string;
  description: string;
  color: string;
  userId: number;
  type: TransactionType;
  /** Short code ("A", "Ñ"), unique per user and type; null clears it. */
  code?: string | null;
  /** Group this category belongs to; null makes it a group. */
  parentId?: number | null;
  /** 1 = allocation; groups of type Out only, null otherwise. */
  kind?: number | null;
  /** Target as % of income; groups only, 0-100, null clears it. */
  budgetPercent?: number | null;
}
