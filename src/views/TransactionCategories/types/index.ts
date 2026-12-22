import type { ReactElement, ReactNode } from "react";
import type { FieldValues } from "react-hook-form";

// @sito/dashboard-app
import type {
  FormDialogPropsType,
  TriggerFormDialogPropsType,
  UseActionDialog,
} from "@sito/dashboard-app";
// @sito/dashboard
import type { ActionType } from "@sito/dashboard";

// lib
import type { AddTransactionCategoryDto, TransactionCategoryDto } from "lib";

export * from "./actions";

export interface TransactionCategoryCardPropsType extends TransactionCategoryDto {
  actions: ActionType<TransactionCategoryDto>[];
  onClick: (id: number) => void;
  selectionMode?: boolean;
  selected?: boolean;
  onSelect?: (id: number) => void;
  onLongPress?: (id: number) => void;
  swipeDeleteOpen?: boolean;
  onSwipeDelete?: () => void;
}

export interface TransactionCategoryFormType
  extends
    Omit<
      TransactionCategoryDto,
      | "deletedAt"
      | "createdAt"
      | "updatedAt"
      | "user"
      | "code"
      | "parentId"
      | "kind"
      | "budgetPercent"
    >,
    FieldValues {
  userId: number;
  code: string;
  /** null = the category is a group. */
  parentId: number | null;
  /** Groups of type Out only: maps to kind 1 (allocation). */
  isAllocation: boolean;
  /** Raw input; "" = no target. Groups only. */
  budgetPercent: string;
}

export type TransactionCategoryFormPropsType =
  FormDialogPropsType<TransactionCategoryFormType>;

export type AddTransactionCategoryDialogPropsType =
  FormDialogPropsType<TransactionCategoryFormType>;

export type EditTransactionCategoryDialogPropsType =
  FormDialogPropsType<TransactionCategoryFormType>;

export interface PrefabCategoriesFormType extends FieldValues {
  keys: string[];
}

export interface PrefabCategoriesPayload {
  items: AddTransactionCategoryDto[];
  keys: string[];
}

export type AddPrefabCategoriesDialogPropsType =
  FormDialogPropsType<PrefabCategoriesFormType>;

export interface MoveToGroupFormType extends FieldValues {
  /** Full selected categories; the batch update needs every field. */
  categories: TransactionCategoryDto[];
  /** Group id as string, or NEW_GROUP_OPTION, or "" while not chosen. */
  groupId: string;
  newGroupName: string;
}

export interface MoveToGroupPayload {
  categories: TransactionCategoryDto[];
  /** Existing target group; null when `newGroupName` is set. */
  groupId: number | null;
  newGroupName: string | null;
}

export interface MoveToGroupResult {
  count: number;
  skipped: number;
  groupName: string;
}

/** Move dialog plus the page toolbar button and the opener with picked rows. */
export type UseMoveToGroupDialogType = UseActionDialog<
  TransactionCategoryDto,
  MoveToGroupFormType
> & {
  toolbarAction: (onClick: () => void) => {
    id: string;
    tooltip: string;
    icon: ReactNode;
    onClick: () => void;
    disabled?: boolean;
  };
  openWith: (selected: TransactionCategoryDto[]) => void;
};

export type MoveToGroupDialogPropsType =
  TriggerFormDialogPropsType<MoveToGroupFormType>;

/** On-screen picking of rows (move to group). */
export interface PickModeType {
  active: boolean;
  /** In the order they were picked. */
  pickedIds: number[];
  start: () => void;
  cancel: () => void;
  toggle: (id: number) => void;
  isPicked: (id: number) => boolean;
}

export interface PickModeFabsPropsType {
  count: number;
  onConfirm: () => void;
  onCancel: () => void;
}

export interface UseMoveToGroupDialogOptions {
  /** After a successful move (e.g. leave pick mode). */
  onMoved?: () => void;
}

/** Categories list: nested by group, or flat by In/Out. */
export type CategoryListMode = "group" | "type";

export interface CategoryGroupedListPropsType {
  items: TransactionCategoryDto[];
  mode: CategoryListMode;
  renderCard: (category: TransactionCategoryDto) => ReactElement;
}

export interface CategoryListModeFabPropsType {
  mode: CategoryListMode;
  onToggle: () => void;
}
