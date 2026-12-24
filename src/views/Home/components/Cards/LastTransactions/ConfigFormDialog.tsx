import { useEffect, useMemo } from "react";
import { Controller, useWatch } from "react-hook-form";
import { useTranslation } from "react-i18next";

// @sito/dashboard
import type { Option } from "@sito/dashboard";
import { SelectInput } from "@sito/dashboard";

// components
import {
  CardAccountField,
  CardCategoriesField,
  CardConfigFormDialog,
  CardExcludedCategoriesField,
  CardToggleField,
  useExcludedCategories,
} from "../ConfigDialog";

// hooks
import { useAccountsCommon } from "../../../../../hooks/queries/useAccountsCommon";
import { useTransactionCategoriesCommon } from "../../../../../hooks/queries/useTransactionCategoriesCommon";

// lib
import type { CommonTransactionCategoryDto } from "lib";
import { getTransactionCategoryDisplayName } from "lib";

// types
import {
  type ConfigFormDialogPropsType,
  type LastTransactionsFormType,
} from "./types";

// constants
import {
  DEFAULT_LAST_TRANSACTIONS_LIMIT,
  MAX_LAST_TRANSACTIONS_LIMIT,
  MIN_LAST_TRANSACTIONS_LIMIT,
} from "./constants";

export const ConfigFormDialog = (
  props: ConfigFormDialogPropsType<LastTransactionsFormType>,
) => {
  const { control, setValue } = props;
  const { t } = useTranslation();

  const { data: accounts } = useAccountsCommon();
  const transactionCategories = useTransactionCategoriesCommon();

  const categoryOptions = useMemo<CommonTransactionCategoryDto[]>(
    () =>
      (transactionCategories.data ?? []).map((category) => ({
        ...category,
        name: getTransactionCategoryDisplayName(category, t),
      })),
    [t, transactionCategories.data],
  );

  useExcludedCategories(
    control,
    setValue,
    transactionCategories.data ? categoryOptions : undefined,
  );

  const limitOptions = useMemo<Option[]>(
    () =>
      Array.from(
        {
          length: MAX_LAST_TRANSACTIONS_LIMIT - MIN_LAST_TRANSACTIONS_LIMIT + 1,
        },
        (_, index) => {
          const value = MIN_LAST_TRANSACTIONS_LIMIT + index;
          return { id: value, value: `${value}` };
        },
      ),
    [],
  );

  const limit = useWatch({ control, name: "limit" });

  useEffect(() => {
    if (setValue && limit === undefined) {
      setValue("limit", DEFAULT_LAST_TRANSACTIONS_LIMIT);
    }
  }, [setValue, limit]);

  return (
    <CardConfigFormDialog
      title={t("_pages:home.dashboard.lastTransactions.configTitle")}
      {...props}
    >
      <Controller
        control={control}
        name="limit"
        render={({ field: { value, onChange, ...rest } }) => (
          <SelectInput
            required
            options={limitOptions}
            value={value ?? DEFAULT_LAST_TRANSACTIONS_LIMIT}
            onChange={(e) => onChange(Number(e.target.value))}
            label={t("_pages:home.dashboard.lastTransactions.limitLabel")}
            inputClassName="dashboard-card-select-input"
            {...rest}
          />
        )}
      />
      <CardAccountField
        control={control}
        name="account"
        accounts={accounts ?? []}
      />
      <CardCategoriesField
        control={control}
        name="categories"
        options={categoryOptions}
        label={t("_pages:home.dashboard.lastTransactions.categoriesLabel")}
        placeholder={t(
          "_pages:home.dashboard.lastTransactions.categoriesPlaceholder",
        )}
        afterChange={(categories) =>
          setValue?.(
            "categoryIds",
            categories.map((category) => category.id),
          )
        }
      />
      <CardExcludedCategoriesField
        control={control}
        setValue={setValue}
        options={categoryOptions}
      />
      <CardToggleField
        control={control}
        name="showFiltersAsBadge"
        id="last-transactions-show-filters-as-badge"
        label={t("_pages:home.dashboard.filterDisplay.badgeToggle")}
      />
    </CardConfigFormDialog>
  );
};
