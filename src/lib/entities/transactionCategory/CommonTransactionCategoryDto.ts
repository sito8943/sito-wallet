import type { SharedCatalogDto } from "../catalog";
import type { BaseCommonEntityDto } from "@sito/dashboard-app";
import type { TransactionType } from "lib";

export interface CommonTransactionCategoryDto
  extends BaseCommonEntityDto, SharedCatalogDto {
  name: string;
  color: string | null;
  code?: string | null;
  parentId?: number | null;
  /** 0 expense, 1 allocation; set on groups only, leaves inherit from parent. */
  kind?: number | null;
  budgetPercent?: number | null;
  auto: boolean;
  type: TransactionType;
  /** System category key (e.g. "TRANSFER_OUT" / "TRANSFER_IN"); absent on user categories. */
  systemKey?: string | null;
}
