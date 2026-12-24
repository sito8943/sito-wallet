import type { CommonAccountDto, CommonTransactionCategoryDto } from "lib";
import type { ReactNode } from "react";
import type {
  Control,
  FieldValues,
  Path,
  UseFormSetValue,
} from "react-hook-form";
import type { Option } from "@sito/dashboard";
import type { FormDialogPropsType } from "@sito/dashboard-app";

export type CardConfigFormDialogPropsType<TForm extends FieldValues> =
  FormDialogPropsType<TForm>;

export type CardFieldPropsType<TForm extends FieldValues> = {
  control?: Control<TForm>;
  name: Path<TForm>;
  label: ReactNode;
  helperText?: string;
};

export type CardToggleFieldPropsType<TForm extends FieldValues> =
  CardFieldPropsType<TForm> & {
    /** DOM id of the checkbox. */
    id: string;
  };

export type CardSelectFieldPropsType<TForm extends FieldValues> =
  CardFieldPropsType<TForm> & {
    options: Option[];
    required?: boolean;
    /** Value shown while the form value is still undefined. */
    fallbackValue?: string | number;
    /** Turns the raw `<select>` string into the stored value (default: as is). */
    parse?: (raw: string) => string | number;
    /** Runs after the form value changed (e.g. to reset dependent fields). */
    afterChange?: (value: string | number) => void;
  };

export type CardAccountFieldPropsType<TForm extends FieldValues> = {
  control?: Control<TForm>;
  name: Path<TForm>;
  /** Common accounts; an empty "any account" choice is added in front. */
  accounts: Option[];
};

export type CardAccountsFieldPropsType<TForm extends FieldValues> = {
  control?: Control<TForm>;
  name: Path<TForm>;
  options: CommonAccountDto[];
  /** Runs after the picked accounts changed (e.g. to sync their ids). */
  afterChange?: (accounts: CommonAccountDto[]) => void;
};

export type CardCategoriesFieldPropsType<TForm extends FieldValues> = {
  control?: Control<TForm>;
  name: Path<TForm>;
  options: CommonTransactionCategoryDto[];
  label: string;
  placeholder: string;
  /** Runs after the picked categories changed (e.g. to sync their ids). */
  afterChange?: (categories: CommonTransactionCategoryDto[]) => void;
};

/** Form fields shared by the cards that can leave categories out. */
export type ExcludedCategoriesFormType = {
  /** Resolved from `excludedCategoryIds`; never persisted. */
  excludedCategories: CommonTransactionCategoryDto[];
  excludedCategoryIds: number[];
};

export type CardExcludedCategoriesFieldPropsType<TForm extends FieldValues> = {
  control?: Control<TForm>;
  setValue?: UseFormSetValue<TForm>;
  options: CommonTransactionCategoryDto[];
};
