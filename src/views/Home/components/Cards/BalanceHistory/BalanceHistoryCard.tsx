import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";

// icons
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faWarning } from "@fortawesome/free-solid-svg-icons";

// hooks
import { useBalanceHistory } from "../../../../../hooks/queries/useBalanceHistory";

// components
import { ConfigFormDialog } from "./ConfigFormDialog";
import { ActiveFilters } from "./ActiveFilters";
import { BalanceChart } from "./BalanceChart";
import { DashboardCard } from "../DashboardCard";
import { resolveCardConfig } from "../utils";

// styles
import "../styles.css";
import "./styles.css";

// types
import type { BalanceHistoryPropsType } from "./types";
import type { CardConfigOverrideType } from "../types";

// utils
import {
  formToDto,
  CONFIG_KEYS,
  getActiveFiltersCount,
  parseFormConfig,
  presetGranularity,
  presetToRange,
  resolvePreset,
} from "./utils";
import { QueryError } from "components";

export const BalanceHistoryCard = (props: BalanceHistoryPropsType) => {
  const { title, config, id, user, onDelete, dragHandleProps } = props;
  const { t, i18n } = useTranslation();
  const [configOverride, setConfigOverride] =
    useState<CardConfigOverrideType | null>(null);
  const effectiveConfig = resolveCardConfig(config, configOverride);

  const { accountIds, preset, currencySymbol } = useMemo(() => {
    const parsed = parseFormConfig(effectiveConfig);
    return {
      accountIds: parsed.accounts.map((account) => account.id),
      preset: resolvePreset(parsed.preset),
      currencySymbol: parsed.accounts[0]?.currency?.symbol ?? "",
    };
  }, [effectiveConfig]);

  const range = useMemo(() => presetToRange(preset), [preset]);

  const { data, isLoading, isPlaceholderData, error, refetch } =
    useBalanceHistory({
      accountIds,
      from: range.from,
      to: range.to,
      granularity: presetGranularity(preset),
    });

  const points = useMemo(() => data?.points ?? [], [data?.points]);
  const hasAdjustments = useMemo(
    () => points.some((p) => p.adjustmentTotal !== 0),
    [points],
  );

  return (
    <DashboardCard
      id={id}
      userId={user?.id ?? 0}
      title={title}
      defaultTitle={t("_pages:home.dashboard.defaultTitles.balanceHistory")}
      config={effectiveConfig}
      className="balance-history-card"
      onDelete={onDelete}
      dragHandleProps={dragHandleProps}
      isBusy={isLoading}
      loadingOverlay={isLoading}
      isRefreshing={isPlaceholderData}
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
      renderActiveFilters={({ formConfig }) => (
        <ActiveFilters
          accounts={formConfig.accounts}
          preset={resolvePreset(formConfig.preset)}
        />
      )}
    >
      {() => {
        if (!accountIds.length)
          return (
            <p className="card-empty">
              {t("_pages:home.dashboard.balanceHistory.noAccount")}
            </p>
          );

        if (error && !data)
          return (
            <QueryError error={error} compact onRetry={() => void refetch()} />
          );

        if (!isLoading && points.length === 0)
          return (
            <p className="card-empty">
              {t("_pages:home.dashboard.balanceHistory.empty")}
            </p>
          );

        return (
          <div className="balance-history-content">
            <BalanceChart
              points={points}
              granularity={data?.granularity ?? presetGranularity(preset)}
              locale={i18n.language}
              currencySymbol={currencySymbol}
              balanceLabel={t("_pages:home.dashboard.balanceHistory.balance")}
              netLabel={t("_pages:home.dashboard.balanceHistory.net")}
            />
            {hasAdjustments && (
              <p className="balance-history-adjustment">
                <FontAwesomeIcon icon={faWarning} />
                {t("_pages:home.dashboard.balanceHistory.adjustmentWarning")}
              </p>
            )}
          </div>
        );
      }}
    </DashboardCard>
  );
};
