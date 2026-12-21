import { Controller } from "react-hook-form";
import type { FieldValues } from "react-hook-form";
import { useTranslation } from "react-i18next";

// @sito/dashboard
import { AutocompleteInput } from "@sito/dashboard";

// lib
import { Tables } from "lib";

// types
import type { CardAccountFieldPropsType } from "./types";

/** Optional single-account picker ("any account" when empty). */
export const CardAccountField = <TForm extends FieldValues>({
  control,
  name,
  accounts,
}: CardAccountFieldPropsType<TForm>) => {
  const { t } = useTranslation();

  return (
    <Controller
      control={control}
      name={name}
      render={({ field: { value, onChange, ...rest } }) => (
        <AutocompleteInput
          value={value ?? null}
          multiple={false}
          label={t("_entities:transaction.account.label")}
          autoComplete={`${Tables.Accounts}-${t(
            "_entities:transaction.account.label",
          )}`}
          onChange={(nextValue) => onChange(nextValue)}
          options={[
            {
              id: "",
              value: t("_entities:transaction.account.placeholder"),
            },
            ...accounts,
          ]}
          containerClassName="dashboard-card-autocomplete-full"
          {...rest}
        />
      )}
    />
  );
};
