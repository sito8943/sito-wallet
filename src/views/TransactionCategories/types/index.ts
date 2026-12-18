import type { FieldValues } from "react-hook-form";

// @sito/dashboard-app
import type { FormDialogPropsType } from "@sito/dashboard-app";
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
