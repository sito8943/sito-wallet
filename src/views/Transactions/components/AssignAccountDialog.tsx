import { useMemo } from "react";
import { Controller } from "react-hook-form";
import { useTranslation } from "react-i18next";

// @sito/dashboard
import type { Option } from "@sito/dashboard";
import { FormDialog } from "components/FormDialog";
import { AutocompleteInput } from "@sito/dashboard";

// hooks
import { useAccountsCommon } from "../../../hooks/queries/useAccountsCommon";

// lib
import { Tables } from "lib";

// types
import type { AssignTransactionAccountDialogPropsType } from "../types";

export function AssignAccountDialog(
  props: AssignTransactionAccountDialogPropsType,
) {
  const { control, isLoading } = props;

  const { t } = useTranslation();

  const accounts = useAccountsCommon();

  const accountOptions = useMemo(
    () => [...(accounts?.data ?? [])] as Option[],
    [accounts?.data],
  );

  return (
    <FormDialog {...props}>
      <Controller
        control={control}
        name="transactionIds"
        render={({ field }) => (
          <input
            {...field}
            type="hidden"
            value={
              Array.isArray(field.value)
                ? field.value.join(",")
                : String(field.value ?? "")
            }
          />
        )}
      />
      <Controller
        control={control}
        name="account"
        rules={{
          required: t("_entities:transaction.account.required"),
        }}
        render={({ field: { value, onChange, ...rest } }) => (
          <AutocompleteInput
            required
            options={accountOptions}
            value={value}
            onChange={(v) => onChange(v)}
            label={t("_entities:transaction.account.label")}
            placeholder={t("_entities:transaction.account.placeholder")}
            autoComplete={`${Tables.Transactions}-${t(
              "_entities:transaction.account.label",
            )}`}
            multiple={false}
            disabled={isLoading}
            {...rest}
          />
        )}
      />
    </FormDialog>
  );
}
