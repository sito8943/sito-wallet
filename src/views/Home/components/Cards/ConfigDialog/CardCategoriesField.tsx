import { Controller } from "react-hook-form";
import type { FieldValues } from "react-hook-form";

// @sito/dashboard
import { AutocompleteInput } from "@sito/dashboard";

// lib
import type { CommonTransactionCategoryDto } from "lib";
import { Tables } from "lib";

// types
import type { CardCategoriesFieldPropsType } from "./types";

/** Multi-select of transaction categories. */
export const CardCategoriesField = <TForm extends FieldValues>({
  control,
  name,
  options,
  label,
  placeholder,
  afterChange,
}: CardCategoriesFieldPropsType<TForm>) => (
  <Controller
    control={control}
    name={name}
    render={({ field: { value, onChange, ...rest } }) => (
      <AutocompleteInput
        value={value ?? []}
        multiple
        label={label}
        placeholder={placeholder}
        autoComplete={`${Tables.Transactions}-${label}`}
        onChange={(nextValue) => {
          const next =
            (nextValue as CommonTransactionCategoryDto[] | null) ?? [];
          onChange(next);
          afterChange?.(next);
        }}
        options={options}
        containerClassName="dashboard-card-autocomplete-full"
        {...rest}
      />
    )}
  />
);
