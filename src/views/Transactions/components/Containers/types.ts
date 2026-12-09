import type { Dispatch, SetStateAction } from "react";

// @sito/dashboard-app
import type { ActionType } from "@sito/dashboard-app";

// lib
import type { CommonTransactionCategoryDto, TransactionDto } from "lib";

// types
import type { UseEditTransactionReturnType } from "../../types";

export type TransactionContainerPropsType = {
  accountId: number;
  categories: CommonTransactionCategoryDto[];
  getActions: (record: TransactionDto) => ActionType<TransactionDto>[];
  editAction: UseEditTransactionReturnType;
  swipedTransactionId?: number | null;
  hideDeletedEntities?: boolean;
  showFilters?: boolean;
  setShowFilters?: Dispatch<SetStateAction<boolean>>;
  onCategoryClick?: (id: number) => void;
  onAddTransaction?: () => void;
  onSwipeDeleteTrigger?: (id: number) => void;
  onSwipeDeleteReset?: () => void;
};
