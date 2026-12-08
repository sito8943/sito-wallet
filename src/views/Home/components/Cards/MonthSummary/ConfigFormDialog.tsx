import { useMemo } from "react";
import { Controller, useWatch } from "react-hook-form";
import { useTranslation } from "react-i18next";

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
import { MONTH_SUMMARY_SECTION_KEYS, MONTH_SUMMARY_VIEWS } from "./constants";

// types
import type { ConfigFormDialogPropsType, MonthSummaryFormType } from "./types";

import "../styles.css";

export const ConfigFormDialog = (
  props: ConfigFormDialogPropsType<MonthSummaryFormType>,
) => {
  const { control } = props;
  const { t } = useTranslation();

  const view = useWatch({ control, name: "view" });
  const transactionCategories = useTransactionCategoriesCommon();

  const viewOptions = useMemo<Option[]>(
    () =>
      MONTH_SUMMARY_VIEWS.map((value) => ({
        id: value,
        value: t(`_pages:home.dashboard.monthSummary.views.${value}`),
      })),
    [t],
  );
  const sectionOptions = useMemo<Option[]>(
    () => [
      { id: "", value: t("_pages:home.dashboard.monthSummary.sectionAll") },
      ...MONTH_SUMMARY_SECTION_KEYS.map((value) => ({
        id: value,
        value: t(`_pages:home.dashboard.monthSummary.sectionOptions.${value}`),
      })),
    ],
    [t],
  );
  const categoryOptions = useMemo<CommonTransactionCategoryDto[]>(
    () =>
      (transactionCategories.data ?? []).map((category) => ({
        ...category,
        name: category.auto
          ? t("_entities:transactionCategory.name.init")
          : category.name,
      })),
    [t, transactionCategories.data],
  );

  return (
    <FormDialog
      title={t("_pages:home.dashboard.monthSummary.configTitle")}
      {...props}
    >
      <Controller
        control={control}
        name="view"
        render={({ field: { value, onChange, ...rest } }) => (
          <SelectInput
            required
            options={viewOptions}
            value={value ?? "FULL"}
            onChange={(e) => onChange(e.target.value)}
            label={t("_pages:home.dashboard.monthSummary.viewLabel")}
            inputClassName="dashboard-card-select-input"
            {...rest}
          />
        )}
      />
      {view === "CATEGORIES" && (
        <>
          <Controller
            control={control}
            name="section"
            render={({ field: { value, onChange, ...rest } }) => (
              <SelectInput
                options={sectionOptions}
                value={value ?? ""}
                onChange={(e) => onChange(e.target.value)}
                label={t("_pages:home.dashboard.monthSummary.sectionLabel")}
                inputClassName="dashboard-card-select-input"
                {...rest}
              />
            )}
          />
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
                helperText={t(
                  "_pages:home.dashboard.monthSummary.categoriesHelper",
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
        </>
      )}
      {view !== "CATEGORIES" && (
        <Controller
          control={control}
          name="accountsInOwnCurrency"
          render={({ field: { value, onChange, ...rest } }) => (
            <CheckInput
              {...rest}
              id="month-summary-accounts-own-currency"
              checked={!!value}
              label={t("_pages:home.dashboard.monthSummary.ownCurrencyLabel")}
              helperText={t(
                "_pages:home.dashboard.monthSummary.ownCurrencyHelper",
              )}
              inputClassName="dashboard-card-toggle-input"
              containerClassName="dashboard-card-toggle"
              onChange={(event) => onChange(event.currentTarget.checked)}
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
