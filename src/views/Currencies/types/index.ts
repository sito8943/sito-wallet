import type { FieldValues } from "react-hook-form";

// @sito/dashboard-app
import type { FormDialogPropsType } from "@sito/dashboard-app";
// @sito/dashboard
import type { ActionType } from "@sito/dashboard";

// lib
import type { AddCurrencyDto, CommonCurrencyDto, CurrencyDto } from "lib";

export interface UseAddCurrencyOptions {
  onCreated?: (currency: CommonCurrencyDto) => void | Promise<void>;
}

export interface PrefabCurrenciesFormType extends FieldValues {
  codes: string[];
}

export interface PrefabCurrenciesPayload {
  items: AddCurrencyDto[];
  codes: string[];
}

export type AddPrefabCurrenciesDialogPropsType =
  FormDialogPropsType<PrefabCurrenciesFormType>;

export interface CurrencyCardPropsType extends CurrencyDto {
  actions: ActionType<CurrencyDto>[];
  onClick: (id: number) => void;
  selectionMode?: boolean;
  selected?: boolean;
  onSelect?: (id: number) => void;
  onLongPress?: (id: number) => void;
  swipeDeleteOpen?: boolean;
  onSwipeDelete?: () => void;
}

export interface CurrencyFormType
  extends
    Omit<CurrencyDto, "deletedAt" | "createdAt" | "updatedAt" | "user">,
    FieldValues {
  userId: number;
}

export type CurrencyFormPropsType = FormDialogPropsType<CurrencyFormType>;

export type AddCurrencyDialogPropsType = FormDialogPropsType<CurrencyFormType>;

export type EditCurrencyDialogPropsType = FormDialogPropsType<CurrencyFormType>;
