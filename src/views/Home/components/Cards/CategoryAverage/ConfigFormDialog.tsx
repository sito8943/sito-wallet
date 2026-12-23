import { useEffect, useMemo } from "react";
import { Controller, useWatch } from "react-hook-form";
import { useTranslation } from "react-i18next";

// @sito/dashboard
import type { Option } from "@sito/dashboard";
import { enumToKeyValueArray } from "@sito/dashboard-app";
import { SelectInput } from "@sito/dashboard";

// components
import {
  CardAccountField,
  CardCategoriesField,
  CardConfigFormDialog,
  CardToggleField,
  useResolvedIds,
} from "../ConfigDialog";

// hooks
import { useAccountsCommon } from "../../../../../hooks/queries/useAccountsCommon";
import { useTransactionCategoriesCommon } from "../../../../../hooks/queries/useTransactionCategoriesCommon";

// lib
import type { CommonTransactionCategoryDto } from "lib";
import { TransactionType, getTransactionCategoryDisplayName } from "lib";

// types
import {
  CategoryAveragePreset,
  type CategoryAverageFormType,
  type ConfigFormDialogPropsType,
} from "./types";

// constants
import { DEFAULT_CATEGORY_AVERAGE_PRESET } from "./constants";

export const ConfigFormDialog = (
  props: ConfigFormDialogPropsType<CategoryAverageFormType>,
) => {
  const { control, setValue } = props;
  const { t } = useTranslation();

  const { data: accounts } = useAccountsCommon();
  const transactionCategories = useTransactionCategoriesCommon();

  const type = useWatch({ control, name: "type" });
  const preset = useWatch({ control, name: "preset" });

  useEffect(() => {
    if (setValue && type === undefined) setValue("type", TransactionType.Out);
  }, [setValue, type]);

  useEffect(() => {
    if (setValue && preset === undefined)
      setValue("preset", DEFAULT_CATEGORY_AVERAGE_PRESET);
  }, [setValue, preset]);

  const typeOptions = useMemo<Option[]>(
    () =>
      enumToKeyValueArray(TransactionType)?.map((item) => ({
        id: item.value,
        value: t(`_entities:transactionCategory.type.values.${item.key}`),
      })) ?? [],
    [t],
  );

  const presetOptions = useMemo<Option[]>(
    () =>
      Object.values(CategoryAveragePreset).map((value) => ({
        id: value,
        value: t(`_pages:home.dashboard.categoryAverage.presets.${value}`),
      })),
    [t],
  );

  const categoryOptions = useMemo<CommonTransactionCategoryDto[]>(
    () =>
      (transactionCategories.data ?? [])
        .filter((category) => category.type === (type ?? TransactionType.Out))
        .map((category) => ({
          ...category,
          name: getTransactionCategoryDisplayName(category, t),
        })),
    [t, transactionCategories.data, type],
  );

  const excludedCategoryIds = useWatch({
    control,
    name: "excludedCategoryIds",
  }) as number[] | undefined;
  const excludedCategories = useWatch({
    control,
    name: "excludedCategories",
  }) as CommonTransactionCategoryDto[] | undefined;

  // Only ids are stored: resolve them to objects (fresh names, deleted
  // items dropped) when the dialog opens.
  useResolvedIds(
    transactionCategories.data ? categoryOptions : undefined,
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

  return (
    <CardConfigFormDialog
      title={t("_pages:home.dashboard.categoryAverage.configTitle")}
      {...props}
    >
      <Controller
        control={control}
        name="type"
        render={({ field: { value, onChange, ...rest } }) => (
          <SelectInput
            required
            options={typeOptions}
            value={value ?? TransactionType.Out}
            onChange={(e) => {
              onChange(Number(e.target.value));
              setValue?.("categories", []);
              setValue?.("categoryIds", []);
              setValue?.("excludedCategories", []);
              setValue?.("excludedCategoryIds", []);
            }}
            label={t("_entities:transactionCategory.type.label")}
            inputClassName="dashboard-card-select-input"
            {...rest}
          />
        )}
      />
      <Controller
        control={control}
        name="preset"
        render={({ field: { value, onChange, ...rest } }) => (
          <SelectInput
            required
            options={presetOptions}
            value={value ?? DEFAULT_CATEGORY_AVERAGE_PRESET}
            onChange={(e) => onChange(e.target.value)}
            label={t("_pages:home.dashboard.categoryAverage.presetLabel")}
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
        label={t("_pages:home.dashboard.categoryAverage.categoriesLabel")}
        placeholder={t(
          "_pages:home.dashboard.categoryAverage.categoriesPlaceholder",
        )}
        afterChange={(categories) =>
          setValue?.(
            "categoryIds",
            categories.map((category) => category.id),
          )
        }
      />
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
      <CardToggleField
        control={control}
        name="showFiltersAsBadge"
        id="category-average-show-filters-as-badge"
        label={t("_pages:home.dashboard.filterDisplay.badgeToggle")}
      />
    </CardConfigFormDialog>
  );
};
