import { Controller } from "react-hook-form";
import type { FieldValues } from "react-hook-form";
import { useTranslation } from "react-i18next";

// @sito/dashboard
import { AutocompleteInput } from "@sito/dashboard";

// lib
import type { CommonAccountDto } from "lib";
import { Tables } from "lib";

// types
import type { CardAccountsFieldPropsType } from "./types";

/** Multi-select of accounts ("all accounts" when empty), any currency. */
export const CardAccountsField = <TForm extends FieldValues>({
  control,
  name,
  options,
  afterChange,
}: CardAccountsFieldPropsType<TForm>) => {
  const { t } = useTranslation();

  return (
    <Controller
      control={control}
      name={name}
      render={({ field: { value, onChange, ...rest } }) => (
        <AutocompleteInput
          value={value ?? []}
          multiple
          label={t("_entities:transaction.accounts.label")}
          placeholder={t("_entities:transaction.accounts.placeholder")}
          autoComplete={`${Tables.Accounts}-${t(
            "_entities:transaction.accounts.label",
          )}`}
          onChange={(nextValue) => {
            const next = (nextValue as CommonAccountDto[] | null) ?? [];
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
};
