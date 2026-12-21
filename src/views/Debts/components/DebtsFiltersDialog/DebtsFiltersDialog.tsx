import { useMemo } from "react";
import { Controller } from "react-hook-form";

import type { Option } from "@sito/dashboard";
import {
  FilterDateRange,
  FilterSelectField,
  FilterTextField,
  FiltersFormDialog,
} from "components/FiltersFormDialog";
import { AutocompleteInput, SortOrder, useTranslation } from "@sito/dashboard";

import { DEBT_DIRECTION_NAME, DEBT_DIRECTIONS } from "lib";

import {
  DEFAULT_DEBT_FILTER_SORTING_BY,
  DEFAULT_DEBT_FILTER_SORTING_ORDER,
} from "../../constants";
import type { DebtsFiltersDialogPropsType } from "../../types";
import { parseDebtFilterSortOrder } from "../../utils";

import "./styles.css";

export function DebtsFiltersDialog(props: DebtsFiltersDialogPropsType) {
  const { control, currencies, handleClear, statusOptions } = props;
  const { t } = useTranslation();

  const directionOptions = useMemo<Option[]>(
    () =>
      DEBT_DIRECTIONS.map((direction) => ({
        id: direction,
        name: t(
          `_entities:debt.direction.values.${DEBT_DIRECTION_NAME[direction]}`,
        ),
      })),
    [t],
  );

  const sortingByOptions = useMemo<Option[]>(
    () => [
      { id: "id", name: t("_entities:base.id.label") },
      {
        id: "counterpartyName",
        name: t("_entities:debt.counterpartyName.label"),
      },
      { id: "direction", name: t("_entities:debt.direction.label") },
      { id: "status", name: t("_entities:debt.status.label") },
      { id: "issuedAt", name: t("_entities:debt.issuedAt.label") },
      { id: "dueAt", name: t("_entities:debt.dueAt.label") },
    ],
    [t],
  );

  const sortingOrderOptions = useMemo<Option[]>(
    () => [
      {
        id: SortOrder.DESC,
        name: t("_pages:debts.filters.order.desc"),
      },
      {
        id: SortOrder.ASC,
        name: t("_pages:debts.filters.order.asc"),
      },
    ],
    [t],
  );

  const anyOption = {
    id: "",
    name: t("_pages:debts.filters.any"),
  };

  return (
    <FiltersFormDialog
      {...props}
      handleClear={handleClear}
      clearLabel={t("_accessibility:buttons.clear")}
    >
      <Controller
        control={control}
        name="currency"
        render={({ field: { value, onChange, ...rest } }) => (
          <AutocompleteInput
            id="debt-currency-filter"
            label={t("_entities:debt.currency.label")}
            placeholder={t("_entities:debt.currency.placeholder")}
            options={currencies}
            value={value}
            onChange={onChange}
            multiple={false}
            {...rest}
          />
        )}
      />

      <div className="debt-filters-grid">
        <FilterSelectField
          control={control}
          name="direction"
          id="debt-direction-filter"
          label={t("_entities:debt.direction.label")}
          options={[anyOption, ...directionOptions]}
        />
        <Controller
          control={control}
          name="status"
          render={({ field: { value, onChange, ...rest } }) => (
            <AutocompleteInput
              id="debt-status-filter"
              label={t("_entities:debt.status.label")}
              placeholder={t("_pages:debts.filters.any")}
              value={value ?? []}
              onChange={onChange}
              options={statusOptions}
              multiple
              {...rest}
            />
          )}
        />
      </div>

      <FilterTextField
        control={control}
        name="counterpartyName"
        id="debt-counterparty-filter"
        label={t("_entities:debt.counterpartyName.label")}
        placeholder={t("_entities:debt.counterpartyName.placeholder")}
      />

      <div className="debt-filters-section">
        <p className="debt-filters-section-title">
          {t("_entities:debt.issuedAt.label")}
        </p>
        <FilterDateRange
          control={control}
          startName="issuedAtStart"
          endName="issuedAtEnd"
          startId="debt-issued-at-start-filter"
          endId="debt-issued-at-end-filter"
          gridClassName="debt-filters-grid"
        />
      </div>

      <div className="debt-filters-section">
        <p className="debt-filters-section-title">
          {t("_entities:debt.dueAt.label")}
        </p>
        <FilterDateRange
          control={control}
          startName="dueAtStart"
          endName="dueAtEnd"
          startId="debt-due-at-start-filter"
          endId="debt-due-at-end-filter"
          gridClassName="debt-filters-grid"
        />
      </div>

      <div className="debt-filters-grid">
        <FilterSelectField
          control={control}
          name="sortingBy"
          id="debt-sort-by"
          label={t("_pages:debts.filters.sortBy")}
          fallbackValue={DEFAULT_DEBT_FILTER_SORTING_BY}
          options={sortingByOptions}
        />
        <FilterSelectField
          control={control}
          name="sortingOrder"
          id="debt-sort-order"
          label={t("_pages:debts.filters.sortOrder")}
          fallbackValue={DEFAULT_DEBT_FILTER_SORTING_ORDER}
          parse={parseDebtFilterSortOrder}
          options={sortingOrderOptions}
        />
      </div>
    </FiltersFormDialog>
  );
}
