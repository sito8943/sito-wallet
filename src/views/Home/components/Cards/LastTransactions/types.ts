import type { FieldValues } from "react-hook-form";

// lib
import type {
  CommonAccountDto,
  CommonTransactionCategoryDto,
  TransactionDto,
  UpdateDashboardCardConfigDto,
} from "lib";
import type { DashboardCardItemPropsType } from "../types";

export type {
  ConfigFormDialogPropsType,
  DashboardCardDragHandlePropsType,
} from "../types";

export type LastTransactionsPropsType = DashboardCardItemPropsType;

export interface LastTransactionsFormType
  extends
    Omit<UpdateDashboardCardConfigDto, "config" | "userId" | "id">,
    FieldValues {
  account: CommonAccountDto | null;
  categories: CommonTransactionCategoryDto[];
  categoryIds: number[];
  /** Resolved from `excludedCategoryIds`; never persisted. */
  excludedCategories: CommonTransactionCategoryDto[];
  /** Categories (or groups, with their children) left out. */
  excludedCategoryIds: number[];
  limit: number;
  showFiltersAsBadge: boolean;
}

export type ActiveFiltersPropsType = {
  account: CommonAccountDto | null;
  categories: CommonTransactionCategoryDto[];
  excludedCategories: CommonTransactionCategoryDto[];
  clearExcludedCategories: () => void;
  limit: number;
};

export type LastTransactionsListPropsType = {
  transactions: TransactionDto[];
  isLoading: boolean;
  onClick: () => void;
};
