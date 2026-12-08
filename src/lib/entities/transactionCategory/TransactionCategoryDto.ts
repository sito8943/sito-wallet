import type { BaseEntityDto, CommonUserDto } from "@sito/dashboard-app";
import type { TransactionType } from "lib";

export interface TransactionCategoryDto extends BaseEntityDto {
  name: string;
  auto: boolean;
  description: string;
  color: string | null;
  code?: string | null;
  parentId?: number | null;
  /** 0 expense, 1 allocation; set on groups only, leaves inherit from parent. */
  kind?: number | null;
  budgetPercent?: number | null;
  type: TransactionType;
  user: CommonUserDto | null;
}
