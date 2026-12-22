import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";

// @sito/dashboard
import { classNames } from "@sito/dashboard";

// hooks
import { useMonthSummary } from "hooks";
import { useAccountsCommon } from "../../../../../hooks/queries/useAccountsCommon";
import { useTransactionCategoriesCommon } from "../../../../../hooks/queries/useTransactionCategoriesCommon";

// lib
import { getTransactionCategoryDisplayName } from "lib";

// components
import { QueryError } from "components";
import { ActiveFilters } from "./ActiveFilters";
import { ConfigFormDialog } from "./ConfigFormDialog";
import { CategoryShareBar } from "./CategoryShareBar";
import { MonthNavigator } from "../MonthSummary/MonthNavigator";
import { DashboardCard } from "../DashboardCard";
import { resolveCardConfig } from "../utils";
import { useCardMonth } from "../useCardMonth";
import {
  isBooleanValue,
  usePersistedCardState,
} from "../usePersistedCardState";

// constants
import { CATEGORY_SHARES_DIRECTIONS, CATEGORY_SHARES_KEY } from "./constants";

// styles
import "../styles.css";
import "../MonthSummary/styles.css";
import "./styles.css";

// types
import type {
  CategorySharesDirectionType,
  CategorySharesPropsType,
} from "./types";
import type { CardConfigOverrideType } from "../types";

// utils
import {
  CONFIG_KEYS,
  categorySharesOf,
  formToDto,
  getActiveFiltersCount,
  hasCategoryGroups,
  isDirectionValue,
  parseFormConfig,
  summaryFiltersOf,
} from "./utils";

export const CategorySharesCard = (props: CategorySharesPropsType) => {
  const { title, config, id, user, onDelete, dragHandleProps } = props;
  const { t, i18n } = useTranslation();
  const [configOverride, setConfigOverride] =
    useState<CardConfigOverrideType | null>(null);
  const effectiveConfig = resolveCardConfig(config, configOverride);

  const {
    month: configMonth,
    showMonthPicker,
    byGroup: configByGroup,
    direction: configDirection,
    accountIds,
    excludedCategoryIds,
  } = useMemo(() => parseFormConfig(effectiveConfig), [effectiveConfig]);
  const { filters, navigator } = useCardMonth(id, configMonth, showMonthPicker);

  // In-card chips (kept across reloads); back to the config when it changes.
  const [byGroup, setByGroup] = usePersistedCardState<boolean>(
    id,
    "byGroup",
    String(configByGroup),
    () => configByGroup,
    isBooleanValue,
  );
  const [direction, setDirection] =
    usePersistedCardState<CategorySharesDirectionType>(
      id,
      "direction",
      configDirection,
      () => configDirection,
      isDirectionValue,
    );

  // Without filters: same request as the month summary card and the monthly
  // finances dialog
  const summaryFilters = useMemo(
    () => summaryFiltersOf(filters, { accountIds, excludedCategoryIds }),
    [filters, accountIds, excludedCategoryIds],
  );
  const { data, isLoading, error } = useMonthSummary(summaryFilters, {
    keepPrevious: true,
  });
  const accountsCommon = useAccountsCommon();
  const categoriesCommon = useTransactionCategoriesCommon();
  // No groups yet: "Group" would show the same bars, so it is off. Unknown
  // while the categories load: keep it on.
  const hasGroups = hasCategoryGroups(categoriesCommon.data);
  const showByGroup = byGroup && hasGroups;

  const shares = useMemo(
    () => (data ? categorySharesOf(data, showByGroup, direction) : []),
    [data, showByGroup, direction],
  );
  const namedCategories = useMemo(
    () =>
      (categoriesCommon.data ?? []).map((category) => ({
        ...category,
        name: getTransactionCategoryDisplayName(category, t),
      })),
    [categoriesCommon.data, t],
  );
  const scale = Math.max(0, ...shares.map((share) => share.amount));

  return (
    <DashboardCard
      id={id}
      userId={user?.id ?? 0}
      title={title}
      defaultTitle={t(
        `_pages:home.dashboard.defaultTitles.categoryShares.${direction}`,
      )}
      config={effectiveConfig}
      className="category-shares-card"
      onDelete={onDelete}
      dragHandleProps={dragHandleProps}
      isBusy={isLoading}
      loadingOverlay={isLoading}
      parseFormConfig={parseFormConfig}
      formToDto={formToDto}
      configKeys={CONFIG_KEYS}
      onConfigSaved={(savedConfig) =>
        setConfigOverride({ baseConfig: config, savedConfig })
      }
      ConfigFormDialog={ConfigFormDialog}
      shouldShowActiveFiltersBadge={(formConfig) =>
        !!formConfig.showFiltersAsBadge
      }
      getActiveFiltersCount={getActiveFiltersCount}
      renderActiveFilters={({ formConfig, onSubmit }) => (
        <ActiveFilters
          accounts={(accountsCommon.data ?? []).filter((account) =>
            formConfig.accountIds.includes(account.id),
          )}
          excludedCategories={namedCategories.filter((category) =>
            formConfig.excludedCategoryIds.includes(category.id),
          )}
          clearAccounts={() =>
            onSubmit({ ...formConfig, accounts: [], accountIds: [] })
          }
          clearExcludedCategories={() =>
            onSubmit({
              ...formConfig,
              excludedCategories: [],
              excludedCategoryIds: [],
            })
          }
        />
      )}
    >
      {({ formConfig }) => (
        <div className="category-shares-content">
          {formConfig.showMonthPicker && (
            <MonthNavigator {...navigator} locale={i18n.language} />
          )}
          <div
            className="category-shares-mode"
            role="group"
            aria-label={t(`${CATEGORY_SHARES_KEY}.directionLabel`)}
          >
            {CATEGORY_SHARES_DIRECTIONS.map((option) => (
              <button
                key={option}
                type="button"
                aria-pressed={direction === option}
                className={classNames(
                  "month-summary-chip category-shares-mode-option",
                  direction === option && "month-summary-chip--active",
                )}
                onClick={() => setDirection(option)}
              >
                {t(`${CATEGORY_SHARES_KEY}.direction.${option}`)}
              </button>
            ))}
          </div>
          <div
            className="category-shares-mode"
            role="group"
            aria-label={t(`${CATEGORY_SHARES_KEY}.modeLabel`)}
          >
            {[false, true].map((option) => {
              const unavailable = option && !hasGroups;
              return (
                <button
                  key={String(option)}
                  type="button"
                  aria-pressed={showByGroup === option}
                  // aria-disabled, not disabled: a disabled button gets no
                  // hover, so the tooltip would never show
                  aria-disabled={unavailable || undefined}
                  data-tooltip-id={unavailable ? "tooltip" : undefined}
                  data-tooltip-content={
                    unavailable
                      ? t(`${CATEGORY_SHARES_KEY}.noGroups`)
                      : undefined
                  }
                  className={classNames(
                    "month-summary-chip category-shares-mode-option",
                    showByGroup === option && "month-summary-chip--active",
                  )}
                  onClick={() => {
                    if (!unavailable) setByGroup(option);
                  }}
                >
                  {t(
                    `${CATEGORY_SHARES_KEY}.${option ? "byGroup" : "byCategory"}`,
                  )}
                </button>
              );
            })}
          </div>
          {error ? (
            <QueryError error={error} compact />
          ) : !data ? null : shares.length ? (
            <ul
              className={classNames(
                "category-shares-rows",
                direction === "IN" && "category-shares-rows--income",
              )}
            >
              {shares.map((share) => (
                <CategoryShareBar
                  key={share.key}
                  share={share}
                  scale={scale}
                  currency={data.baseCurrency}
                />
              ))}
            </ul>
          ) : (
            <p className="card-empty">
              {t(`${CATEGORY_SHARES_KEY}.empty.${direction}`)}
            </p>
          )}
        </div>
      )}
    </DashboardCard>
  );
};
