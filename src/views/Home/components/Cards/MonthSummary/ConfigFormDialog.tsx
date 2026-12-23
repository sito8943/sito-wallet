import { useMemo } from "react";
import { Controller, useWatch } from "react-hook-form";
import { useTranslation } from "react-i18next";

// @sito/dashboard
import type { Option } from "@sito/dashboard";
import { AutocompleteInput } from "@sito/dashboard";

// components
import {
  CardCategoriesField,
  CardConfigFormDialog,
  CardSelectField,
  CardToggleField,
  useResolvedIds,
} from "../ConfigDialog";

// hooks
import { useTransactionCategoriesCommon } from "../../../../../hooks/queries/useTransactionCategoriesCommon";

// lib
import type { CommonTransactionCategoryDto } from "lib";
import { Tables, getTransactionCategoryDisplayName } from "lib";

// constants
import {
  MONTH_SUMMARY_MONTH_CHOICES,
  MONTH_SUMMARY_PERIODS,
} from "./constants";

// utils
import { getCategoryOptions, getGroupOptions, pruneCategoryIds } from "./utils";

// components
import { FieldWithInfo } from "components";

// types
import type { ConfigFormDialogPropsType, MonthSummaryFormType } from "./types";

export const ConfigFormDialog = (
  props: ConfigFormDialogPropsType<MonthSummaryFormType>,
) => {
  const { control, setValue } = props;
  const { t } = useTranslation();
  const groupsHelper = t("_pages:home.dashboard.monthSummary.groupsHelper");

  const transactionCategories = useTransactionCategoriesCommon();

  const periodOptions = useMemo<Option[]>(
    () =>
      MONTH_SUMMARY_PERIODS.map((value) => ({
        id: value,
        value: t(`_pages:home.dashboard.monthSummary.periodOptions.${value}`),
      })),
    [t],
  );
  const monthOptions = useMemo<Option[]>(
    () =>
      MONTH_SUMMARY_MONTH_CHOICES.map((value) => ({
        id: value,
        value: t(`_pages:home.dashboard.monthSummary.monthOptions.${value}`),
      })),
    [t],
  );
  const groupIds: number[] = useWatch({ control, name: "groupIds" }) ?? [];
  const pickedCategoryIds: number[] =
    useWatch({ control, name: "categoryIds" }) ?? [];
  const pickCategories = !!useWatch({ control, name: "pickCategories" });

  const excludedCategoryIds = useWatch({
    control,
    name: "excludedCategoryIds",
  }) as number[] | undefined;
  const excludedCategories = useWatch({
    control,
    name: "excludedCategories",
  }) as CommonTransactionCategoryDto[] | undefined;

  const namedCategories = useMemo<CommonTransactionCategoryDto[]>(
    () =>
      (transactionCategories.data ?? []).map((category) => ({
        ...category,
        name: getTransactionCategoryDisplayName(category, t),
      })),
    [t, transactionCategories.data],
  );
  // Only ids are stored: resolve them to objects (fresh names, deleted
  // items dropped) when the dialog opens.
  useResolvedIds(
    transactionCategories.data ? namedCategories : undefined,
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
  const groupOptions = useMemo(
    () => getGroupOptions(namedCategories),
    [namedCategories],
  );
  const categoryOptions = useMemo(
    () => getCategoryOptions(namedCategories, groupIds),
    [namedCategories, groupIds],
  );

  return (
    <CardConfigFormDialog
      title={t("_pages:home.dashboard.monthSummary.configTitle")}
      {...props}
    >
      <CardSelectField
        control={control}
        name="period"
        options={periodOptions}
        label={t("_pages:home.dashboard.monthSummary.periodLabel")}
      />
      <CardSelectField
        control={control}
        name="month"
        options={monthOptions}
        label={t("_pages:home.dashboard.monthSummary.monthLabel")}
      />
      <CardToggleField
        control={control}
        name="showPeriodPicker"
        id="month-summary-show-period-picker"
        label={t("_pages:home.dashboard.monthSummary.showPeriodPicker")}
      />
      <FieldWithInfo info={groupsHelper}>
        <Controller
          control={control}
          name="groupIds"
          render={({ field: { value, onChange, ...rest } }) => (
            <AutocompleteInput
              value={groupOptions.filter((group) =>
                ((value as number[] | undefined) ?? []).includes(group.id),
              )}
              multiple
              label={t("_pages:home.dashboard.monthSummary.groupsLabel")}
              placeholder={t(
                "_pages:home.dashboard.monthSummary.groupsPlaceholder",
              )}
              autoComplete={`${Tables.Transactions}-month-summary-groups`}
              onChange={(nextValue) => {
                const nextGroupIds = (
                  (nextValue as CommonTransactionCategoryDto[] | null) ?? []
                ).map((group) => group.id);
                onChange(nextGroupIds);
                // Drop picked categories that left with their group.
                const current = pickedCategoryIds;
                const pruned = pruneCategoryIds(
                  namedCategories,
                  nextGroupIds,
                  current,
                );
                if (pruned.length !== current.length)
                  setValue?.("categoryIds", pruned);
              }}
              options={groupOptions}
              containerClassName="dashboard-card-autocomplete-grow"
              {...rest}
            />
          )}
        />
      </FieldWithInfo>
      <CardToggleField
        control={control}
        name="pickCategories"
        id="month-summary-pick-categories"
        label={t("_pages:home.dashboard.monthSummary.pickCategories")}
      />
      {pickCategories && (
        <Controller
          control={control}
          name="categoryIds"
          render={({ field: { value, onChange, ...rest } }) => (
            <AutocompleteInput
              value={categoryOptions.filter((category) =>
                ((value as number[] | undefined) ?? []).includes(category.id),
              )}
              multiple
              label={t("_pages:home.dashboard.monthSummary.categoriesLabel")}
              placeholder={t(
                "_pages:home.dashboard.monthSummary.categoriesPlaceholder",
              )}
              autoComplete={`${Tables.Transactions}-month-summary-categories`}
              onChange={(nextValue) =>
                onChange(
                  (
                    (nextValue as CommonTransactionCategoryDto[] | null) ?? []
                  ).map((category) => category.id),
                )
              }
              options={categoryOptions}
              containerClassName="dashboard-card-autocomplete-full"
              {...rest}
            />
          )}
        />
      )}
      <CardCategoriesField
        control={control}
        name="excludedCategories"
        options={namedCategories}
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
        name="showFiltersAsBadge"
        id="month-summary-show-filters-as-badge"
        label={t("_pages:home.dashboard.filterDisplay.badgeToggle")}
      />
    </CardConfigFormDialog>
  );
};
