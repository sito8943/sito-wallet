import { useMemo, useState } from "react";

// hooks
import { useWeekly } from "../../../../../hooks/queries/useWeekly";

// components
import { Money, QueryError } from "components";
import { ConfigFormDialog } from "./ConfigFormDialog";
import { ActiveFilters } from "./ActiveFilters";
import { DashboardCard } from "../DashboardCard";
import { resolveCardConfig } from "../utils";

// styles
import "../styles.css";

// types
import type { WeeklySpentPropsType } from "./types";
import type { CardConfigOverrideType } from "../types";

// utils
import {
  formToDto,
  getActiveFiltersCount,
  getCurrentWeekRange,
  parseFilterConfig,
  parseFormConfig,
} from "./utils";

export const WeeklySpentCard = (props: WeeklySpentPropsType) => {
  const { title, config, id, user, onDelete, dragHandleProps } = props;
  const [configOverride, setConfigOverride] =
    useState<CardConfigOverrideType | null>(null);
  const effectiveConfig = resolveCardConfig(config, configOverride);

  const filterConfig = useMemo(
    () => parseFilterConfig(effectiveConfig),
    [effectiveConfig],
  );

  const range = useMemo(() => getCurrentWeekRange(), []);

  const { data, isLoading, isPlaceholderData, error, refetch } = useWeekly({
    ...filterConfig,
  });

  const amount = data?.currentWeek ?? 0;
  const symbol = data?.account?.currency?.symbol ?? "";
  const name = data?.account?.currency?.name ?? "";

  return (
    <DashboardCard
      id={id}
      userId={user?.id ?? 0}
      title={title}
      config={effectiveConfig}
      onDelete={onDelete}
      dragHandleProps={dragHandleProps}
      isBusy={isLoading}
      loadingOverlay={isLoading}
      isRefreshing={isPlaceholderData}
      parseFormConfig={parseFormConfig}
      formToDto={formToDto}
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
          {...formConfig}
          startDate={range.start}
          endDate={range.end}
          clearAccounts={() => onSubmit({ ...formConfig, accounts: [] })}
        />
      )}
    >
      {() =>
        error && !data ? (
          <QueryError error={error} compact onRetry={() => void refetch()} />
        ) : (
          <p className="weekly-spent-amount poppins">
            <Money
              amount={amount}
              currency={{ name, symbol }}
              loading={isLoading}
            />
          </p>
        )
      }
    </DashboardCard>
  );
};
