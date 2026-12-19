import type { Dispatch, SetStateAction } from "react";

// @sito/dashboard
import type { ActionType } from "@sito/dashboard";

// lib
import type { CommonTransactionCategoryDto, TransactionDto } from "lib";

// types
import type {
  TransactionCardPropsType,
  UseEditTransactionReturnType,
} from "../../types";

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
  onOpenContextMenu?: TransactionCardPropsType["onOpenContextMenu"];
};
