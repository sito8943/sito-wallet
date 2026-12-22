import { useMemo } from "react";
import { useWatch } from "react-hook-form";
import { useTranslation } from "react-i18next";

// @sito/dashboard
import type { Option } from "@sito/dashboard";

// components
import {
  CardAccountsField,
  CardCategoriesField,
  CardConfigFormDialog,
  CardSelectField,
  CardToggleField,
  useMonthOptions,
  useResolvedIds,
} from "../ConfigDialog";

// hooks
import { useAccountsCommon } from "../../../../../hooks/queries/useAccountsCommon";
import { useTransactionCategoriesCommon } from "../../../../../hooks/queries/useTransactionCategoriesCommon";

// lib
import type { CommonAccountDto, CommonTransactionCategoryDto } from "lib";
import { getTransactionCategoryDisplayName } from "lib";

// constants
import { CATEGORY_SHARES_DIRECTIONS, CATEGORY_SHARES_KEY } from "./constants";

// types
import type {
  CategorySharesFormType,
  ConfigFormDialogPropsType,
} from "./types";

const SUMMARY_KEY = "_pages:home.dashboard.monthSummary";

export const ConfigFormDialog = (
  props: ConfigFormDialogPropsType<CategorySharesFormType>,
) => {
  const { control, setValue } = props;
  const { t } = useTranslation();
  const monthOptions = useMonthOptions();

  const { data: accounts } = useAccountsCommon();
  const transactionCategories = useTransactionCategoriesCommon();
  const categoryOptions = useMemo<CommonTransactionCategoryDto[] | undefined>(
    () =>
      transactionCategories.data?.map((category) => ({
        ...category,
        name: getTransactionCategoryDisplayName(category, t),
      })),
    [t, transactionCategories.data],
  );

  const accountIds = useWatch({ control, name: "accountIds" }) as
    number[] | undefined;
  const selectedAccounts = useWatch({ control, name: "accounts" }) as
    CommonAccountDto[] | undefined;
  const excludedCategoryIds = useWatch({
    control,
    name: "excludedCategoryIds",
  }) as number[] | undefined;
  const excludedCategories = useWatch({
    control,
    name: "excludedCategories",
  }) as CommonTransactionCategoryDto[] | undefined;

  useResolvedIds(accounts, accountIds, selectedAccounts, (resolved) => {
    setValue?.("accounts", resolved);
    setValue?.(
      "accountIds",
      resolved.map((item) => item.id),
    );
  });
  useResolvedIds(
    categoryOptions,
    excludedCategoryIds,
    excludedCategories,
    (resolved) => {
      setValue?.("excludedCategories", resolved);
      setValue?.(
        "excludedCategoryIds",
        resolved.map((item) => item.id),
      );
    },
  );

  const directionOptions = useMemo<Option[]>(
    () =>
      CATEGORY_SHARES_DIRECTIONS.map((direction) => ({
        id: direction,
        value: t(`${CATEGORY_SHARES_KEY}.direction.${direction}`),
      })),
    [t],
  );

  return (
    <CardConfigFormDialog
      title={t(`${CATEGORY_SHARES_KEY}.configTitle`)}
      {...props}
    >
      <CardSelectField
        control={control}
        name="month"
        options={monthOptions}
        label={t(`${SUMMARY_KEY}.monthLabel`)}
      />
      <CardSelectField
        control={control}
        name="direction"
        options={directionOptions}
        label={t(`${CATEGORY_SHARES_KEY}.directionDefault`)}
      />
      <CardAccountsField
        control={control}
        name="accounts"
        options={accounts ?? []}
        afterChange={(next) =>
          setValue?.(
            "accountIds",
            next.map((account) => account.id),
          )
        }
      />
      <CardCategoriesField
        control={control}
        name="excludedCategories"
        options={categoryOptions ?? []}
        label={t("_entities:transaction.typeResume.excludedCategories.label")}
        placeholder={t(
          "_entities:transaction.typeResume.excludedCategories.placeholder",
        )}
        afterChange={(next) =>
          setValue?.(
            "excludedCategoryIds",
            next.map((category) => category.id),
          )
        }
      />
      <CardToggleField
        control={control}
        name="byGroup"
        id="category-shares-by-group"
        label={t(`${CATEGORY_SHARES_KEY}.byGroupDefault`)}
      />
      <CardToggleField
        control={control}
        name="showFiltersAsBadge"
        id="category-shares-show-filters-as-badge"
        label={t("_pages:home.dashboard.filterDisplay.badgeToggle")}
      />
      <CardToggleField
        control={control}
        name="showMonthPicker"
        id="category-shares-show-month-picker"
        label={t(`${CATEGORY_SHARES_KEY}.showMonthPicker`)}
      />
    </CardConfigFormDialog>
  );
};
