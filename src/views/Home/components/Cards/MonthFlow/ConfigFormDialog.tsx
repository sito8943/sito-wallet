import { useEffect, useMemo } from "react";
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
} from "../ConfigDialog";

// hooks
import { useAccountsCommon } from "../../../../../hooks/queries/useAccountsCommon";
import { useTransactionCategoriesCommon } from "../../../../../hooks/queries/useTransactionCategoriesCommon";

// lib
import type { CommonAccountDto, CommonTransactionCategoryDto } from "lib";
import { getTransactionCategoryDisplayName } from "lib";

// constants
import {
  MONTH_FLOW_KEY,
  MONTH_FLOW_MAX_CATEGORIES,
  MONTH_FLOW_WINDOWS,
} from "./constants";

// types
import type { ConfigFormDialogPropsType, MonthFlowFormType } from "./types";

// utils
import { haveSameIds, haveSameOrderedIds } from "./utils";

export const ConfigFormDialog = (
  props: ConfigFormDialogPropsType<MonthFlowFormType>,
) => {
  const { control, setValue } = props;
  const { t } = useTranslation();

  const { data: accounts } = useAccountsCommon();
  const transactionCategories = useTransactionCategoriesCommon();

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

  const byType = useWatch({ control, name: "byType" }) as boolean | undefined;
  const categoryIds = useWatch({ control, name: "categoryIds" }) as
    number[] | undefined;
  const pickedCategories = useWatch({ control, name: "categories" }) as
    CommonTransactionCategoryDto[] | undefined;

  // Only ids are stored: resolve them to objects (fresh names, deleted
  // accounts dropped) when the dialog opens.
  useEffect(() => {
    if (!setValue || !accounts) return;
    const resolved = (accountIds ?? [])
      .map((id) => accounts.find((item) => item.id === id))
      .filter((item): item is CommonAccountDto => !!item);
    if (
      !haveSameIds(
        resolved.map((item) => item.id),
        (selectedAccounts ?? []).map((item) => item.id),
      )
    )
      setValue("accounts", resolved);
    if (
      !haveSameIds(
        resolved.map((item) => item.id),
        accountIds ?? [],
      )
    )
      setValue(
        "accountIds",
        resolved.map((item) => item.id),
      );
  }, [accounts, accountIds, selectedAccounts, setValue]);

  const categoryOptions = useMemo<CommonTransactionCategoryDto[]>(
    () =>
      (transactionCategories.data ?? []).map((category) => ({
        ...category,
        name: getTransactionCategoryDisplayName(category, t),
      })),
    [t, transactionCategories.data],
  );

  useEffect(() => {
    if (!setValue || !transactionCategories.data) return;
    const resolved = categoryOptions.filter((category) =>
      (excludedCategoryIds ?? []).includes(category.id),
    );
    if (
      !haveSameIds(
        resolved.map((item) => item.id),
        (excludedCategories ?? []).map((item) => item.id),
      )
    )
      setValue("excludedCategories", resolved);
    if (
      !haveSameIds(
        resolved.map((item) => item.id),
        excludedCategoryIds ?? [],
      )
    )
      setValue(
        "excludedCategoryIds",
        resolved.map((item) => item.id),
      );
  }, [
    categoryOptions,
    excludedCategories,
    excludedCategoryIds,
    setValue,
    transactionCategories.data,
  ]);

  // Picked categories keep the order the user chose (it is the column order)
  useEffect(() => {
    if (!setValue || !transactionCategories.data) return;
    const resolved = (categoryIds ?? [])
      .map((id) => categoryOptions.find((item) => item.id === id))
      .filter((item): item is CommonTransactionCategoryDto => !!item)
      .slice(0, MONTH_FLOW_MAX_CATEGORIES);
    const resolvedIds = resolved.map((item) => item.id);
    if (
      !haveSameOrderedIds(
        resolvedIds,
        (pickedCategories ?? []).map((item) => item.id),
      )
    )
      setValue("categories", resolved);
    if (!haveSameOrderedIds(resolvedIds, categoryIds ?? []))
      setValue("categoryIds", resolvedIds);
  }, [
    categoryIds,
    categoryOptions,
    pickedCategories,
    setValue,
    transactionCategories.data,
  ]);

  const monthOptions = useMonthOptions();
  const windowOptions = useMemo<Option[]>(
    () =>
      MONTH_FLOW_WINDOWS.map((count) => ({
        id: count,
        value: t(`${MONTH_FLOW_KEY}.monthsOption`, { count }),
      })),
    [t],
  );

  return (
    <CardConfigFormDialog title={t(`${MONTH_FLOW_KEY}.configTitle`)} {...props}>
      <CardSelectField
        control={control}
        name="month"
        options={monthOptions}
        label={t(`${MONTH_FLOW_KEY}.lastMonthLabel`)}
      />
      <CardSelectField
        control={control}
        name="months"
        options={windowOptions}
        parse={Number}
        label={t(`${MONTH_FLOW_KEY}.monthsLabel`)}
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
      <CardToggleField
        control={control}
        name="byType"
        id="month-flow-by-type"
        label={t(`${MONTH_FLOW_KEY}.byType`)}
      />
      {byType === false ? (
        <>
          <CardCategoriesField
            control={control}
            name="categories"
            options={categoryOptions}
            label={t(`${MONTH_FLOW_KEY}.categoriesLabel`)}
            placeholder={t(`${MONTH_FLOW_KEY}.categoriesPlaceholder`)}
            afterChange={(next) => {
              // A 4th pick is trimmed: the first three stay
              const kept = next.slice(0, MONTH_FLOW_MAX_CATEGORIES);
              if (kept.length !== next.length) setValue?.("categories", kept);
              setValue?.(
                "categoryIds",
                kept.map((category) => category.id),
              );
            }}
          />
          <p className="month-flow-hint">
            {t(`${MONTH_FLOW_KEY}.maxCategories`)}
          </p>
        </>
      ) : (
        <CardCategoriesField
          control={control}
          name="excludedCategories"
          options={categoryOptions}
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
      )}
      <CardToggleField
        control={control}
        name="showSavingsRate"
        id="month-flow-show-savings-rate"
        label={t(`${MONTH_FLOW_KEY}.showSavingsRate`)}
      />
      <CardToggleField
        control={control}
        name="showSpendingRate"
        id="month-flow-show-spending-rate"
        label={t(`${MONTH_FLOW_KEY}.showSpendingRate`)}
      />
      <CardToggleField
        control={control}
        name="showTotals"
        id="month-flow-show-totals"
        label={t(`${MONTH_FLOW_KEY}.showTotals`)}
      />
      <CardToggleField
        control={control}
        name="showFiltersAsBadge"
        id="month-flow-show-filters-as-badge"
        label={t("_pages:home.dashboard.filterDisplay.badgeToggle")}
      />
      <CardToggleField
        control={control}
        name="showMonthPicker"
        id="month-flow-show-month-picker"
        label={t(`${MONTH_FLOW_KEY}.showMonthPicker`)}
      />
    </CardConfigFormDialog>
  );
};
