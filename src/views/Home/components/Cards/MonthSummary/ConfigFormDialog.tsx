import { useMemo } from "react";
import { Controller, useWatch } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCircleInfo } from "@fortawesome/free-solid-svg-icons";

// @sito/dashboard-app
import type { Option } from "@sito/dashboard-app";
import {
  AutocompleteInput,
  CheckInput,
  FormDialog,
  SelectInput,
} from "@sito/dashboard-app";

// hooks
import { useTransactionCategoriesCommon } from "../../../../../hooks/queries/useTransactionCategoriesCommon";

// lib
import type { CommonTransactionCategoryDto } from "lib";
import { Tables } from "lib";

// constants
import {
  MONTH_SUMMARY_MONTH_CHOICES,
  MONTH_SUMMARY_PERIODS,
} from "./constants";

// utils
import { getCategoryOptions, getGroupOptions, pruneCategoryIds } from "./utils";

// types
import type { ConfigFormDialogPropsType, MonthSummaryFormType } from "./types";

import "../styles.css";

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

  const namedCategories = useMemo<CommonTransactionCategoryDto[]>(
    () =>
      (transactionCategories.data ?? []).map((category) => ({
        ...category,
        name: category.auto
          ? t("_entities:transactionCategory.name.init")
          : category.name,
      })),
    [t, transactionCategories.data],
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
    <FormDialog
      title={t("_pages:home.dashboard.monthSummary.configTitle")}
      {...props}
    >
      <Controller
        control={control}
        name="period"
        render={({ field: { value, onChange, ...rest } }) => (
          <SelectInput
            options={periodOptions}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            label={t("_pages:home.dashboard.monthSummary.periodLabel")}
            inputClassName="dashboard-card-select-input"
            {...rest}
          />
        )}
      />
      <Controller
        control={control}
        name="month"
        render={({ field: { value, onChange, ...rest } }) => (
          <SelectInput
            options={monthOptions}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            label={t("_pages:home.dashboard.monthSummary.monthLabel")}
            inputClassName="dashboard-card-select-input"
            {...rest}
          />
        )}
      />
      <Controller
        control={control}
        name="showPeriodPicker"
        render={({ field: { value, onChange, ...rest } }) => (
          <CheckInput
            {...rest}
            id="month-summary-show-period-picker"
            checked={!!value}
            label={t("_pages:home.dashboard.monthSummary.showPeriodPicker")}
            inputClassName="dashboard-card-toggle-input"
            containerClassName="dashboard-card-toggle"
            onChange={(event) => onChange(event.currentTarget.checked)}
          />
        )}
      />
      <div className="dashboard-card-field-row">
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
        <FontAwesomeIcon
          icon={faCircleInfo}
          tabIndex={0}
          aria-label={groupsHelper}
          data-tooltip-id="tooltip"
          data-tooltip-content={groupsHelper}
          className="dashboard-card-info"
        />
      </div>
      <Controller
        control={control}
        name="pickCategories"
        render={({ field: { value, onChange, ...rest } }) => (
          <CheckInput
            {...rest}
            id="month-summary-pick-categories"
            checked={!!value}
            label={t("_pages:home.dashboard.monthSummary.pickCategories")}
            inputClassName="dashboard-card-toggle-input"
            containerClassName="dashboard-card-toggle"
            onChange={(event) => onChange(event.currentTarget.checked)}
          />
        )}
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
      <Controller
        control={control}
        name="showFiltersAsBadge"
        render={({ field: { value, onChange, ...rest } }) => (
          <CheckInput
            {...rest}
            id="month-summary-show-filters-as-badge"
            checked={!!value}
            label={t("_pages:home.dashboard.filterDisplay.badgeToggle")}
            inputClassName="dashboard-card-toggle-input"
            containerClassName="dashboard-card-toggle"
            onChange={(event) => onChange(event.currentTarget.checked)}
          />
        )}
      />
    </FormDialog>
  );
};
