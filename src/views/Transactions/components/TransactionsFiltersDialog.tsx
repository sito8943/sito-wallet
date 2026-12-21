import { useMemo } from "react";
import { Controller, useWatch } from "react-hook-form";
import { useTranslation } from "react-i18next";

// @sito/dashboard
import type { Option } from "@sito/dashboard";
import {
  FilterDateRange,
  FilterSelectField,
  FilterTextField,
  FiltersFormDialog,
} from "components/FiltersFormDialog";
import { AutocompleteInput, SortOrder } from "@sito/dashboard";

// types
import type { TransactionsMobileFiltersDialogPropsType } from "../types";

// utils
import { getTransactionTypeOptions } from "./Containers/transactionColumns";
import {
  DEFAULT_SORTING_BY,
  DEFAULT_SORTING_ORDER,
  parseSortOrder,
} from "../hooks";

import "./styles.css";

export const TransactionsMobileFilters = (
  props: TransactionsMobileFiltersDialogPropsType,
) => {
  const {
    autoFilterOptions,
    categories,
    control,
    handleClear,
    hideDeletedEntities = false,
  } = props;

  const { t } = useTranslation();

  const categoryOptions = useMemo(
    () => [...(categories ?? [])] as Option[],
    [categories],
  );

  const typeOptions = useMemo(() => getTransactionTypeOptions(t), [t]);

  const sortingByOptions = useMemo(
    () =>
      [
        {
          id: "date",
          name: t("_entities:transaction.date.label"),
        },
        {
          id: "amount",
          name: t("_entities:transaction.amount.label"),
        },
        {
          id: "description",
          name: t("_entities:base.description.label"),
        },
      ] as Option[],
    [t],
  );

  const sortingOrderOptions = useMemo(
    () =>
      [
        {
          id: SortOrder.DESC,
          name: t("_pages:transactions.mobileFilters.order.desc"),
        },
        {
          id: SortOrder.ASC,
          name: t("_pages:transactions.mobileFilters.order.asc"),
        },
      ] as Option[],
    [t],
  );

  const softDeleteScopeOptions = useMemo(() => {
    const activeOption = {
      id: "ACTIVE",
      name: t("_entities:base.deleted.scope.values.active"),
    };

    if (hideDeletedEntities) return [activeOption] as Option[];

    return [
      activeOption,
      {
        id: "DELETED",
        name: t("_entities:base.deleted.scope.values.deleted"),
      },
      {
        id: "ALL",
        name: t("_entities:base.deleted.scope.values.all"),
      },
    ] as Option[];
  }, [t, hideDeletedEntities]);

  const softDeleteScopeValue = useWatch({
    control,
    name: "softDeleteScope",
  }) as string | undefined;

  const effectiveSoftDeleteScopeValue = hideDeletedEntities
    ? "ACTIVE"
    : softDeleteScopeValue;

  return (
    <FiltersFormDialog {...props} handleClear={handleClear} clearLabel="Clear">
      <Controller
        control={control}
        name="category"
        render={({ field: { value, onChange, ...rest } }) => (
          <AutocompleteInput
            id="mobile-transaction-category-filter"
            label={t("_entities:transaction.category.label")}
            placeholder={t("_entities:transaction.category.placeholder")}
            options={categoryOptions}
            value={value ?? []}
            onChange={(nextValue) => onChange(nextValue)}
            multiple
            {...rest}
          />
        )}
      />
      <div className="transactions-filter-grid">
        <FilterSelectField
          control={control}
          name="type"
          id="mobile-transaction-type-filter"
          label={t("_entities:transactionCategory.type.label")}
          options={[
            {
              id: "",
              name: t("_pages:transactions.mobileFilters.any"),
            },
            ...typeOptions,
          ]}
        />
        <FilterSelectField
          control={control}
          name="auto"
          id="mobile-transaction-auto-filter"
          label={t("_entities:transaction.auto.label")}
          options={autoFilterOptions}
        />
      </div>
      <div className="transactions-filter-grid">
        <FilterTextField
          control={control}
          name="amount"
          id="mobile-transaction-amount-filter"
          type="number"
          step="any"
          label={t("_entities:transaction.amount.label")}
          placeholder={t("_entities:transaction.amount.placeholder")}
        />
      </div>
      <FilterTextField
        control={control}
        name="description"
        id="mobile-transaction-description-filter"
        label={t("_entities:base.description.label")}
        placeholder={t("_entities:base.description.placeholder")}
      />

      <FilterDateRange
        control={control}
        startName="dateStart"
        endName="dateEnd"
        startId="mobile-transaction-date-start-filter"
        endId="mobile-transaction-date-end-filter"
        gridClassName="transactions-filter-grid"
      />
      {!hideDeletedEntities ? (
        <FilterSelectField
          control={control}
          name="softDeleteScope"
          id="mobile-transaction-soft-delete-scope-filter"
          label={t("_entities:base.deleted.scope.label")}
          fallbackValue="ACTIVE"
          options={softDeleteScopeOptions}
        />
      ) : null}
      {effectiveSoftDeleteScopeValue === "DELETED" ? (
        <FilterDateRange
          control={control}
          startName="deletedAtStart"
          endName="deletedAtEnd"
          startId="mobile-transaction-deleted-at-start-filter"
          endId="mobile-transaction-deleted-at-end-filter"
          gridClassName="transactions-filter-grid"
        />
      ) : null}
      <div className="transactions-filter-grid">
        <FilterSelectField
          control={control}
          name="sortingBy"
          id="mobile-transaction-sort-by"
          label={t("_pages:transactions.mobileFilters.sortBy")}
          fallbackValue={DEFAULT_SORTING_BY}
          options={sortingByOptions}
        />
        <FilterSelectField
          control={control}
          name="sortingOrder"
          id="mobile-transaction-sort-order"
          label={t("_pages:transactions.mobileFilters.sortOrder")}
          fallbackValue={DEFAULT_SORTING_ORDER}
          parse={parseSortOrder}
          options={sortingOrderOptions}
        />
      </div>
    </FiltersFormDialog>
  );
};

export default TransactionsMobileFilters;
