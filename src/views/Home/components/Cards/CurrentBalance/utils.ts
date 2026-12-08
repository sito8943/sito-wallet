import type { UpdateDashboardCardConfigDto } from "lib";
import type { CurrentBalanceFormType } from "./types";
import { parseCardConfig } from "../utils";

export const defaultConfig: CurrentBalanceFormType = {
  account: null,
  showFiltersAsBadge: false,
  showDebts: false,
  showLastTransactions: false,
};

/**
 * Config keys this card owns; other stored keys survive a save (mergeCardConfig).
 */
export const CONFIG_KEYS = [
  "account",
  "showFiltersAsBadge",
  "showDebts",
  "showLastTransactions",
] as const;

export const formToDto = (
  data: CurrentBalanceFormType,
): UpdateDashboardCardConfigDto => {
  const stringified = JSON.stringify({
    account: data.account,
    showFiltersAsBadge: !!data.showFiltersAsBadge,
    showDebts: !!data.showDebts,
    showLastTransactions: !!data.showLastTransactions,
  });
  return {
    userId: data.userId,
    id: data.id,
    config: stringified,
  };
};

export const parseFormConfig = (cfg?: string | null): CurrentBalanceFormType =>
  parseCardConfig<Partial<CurrentBalanceFormType>, CurrentBalanceFormType>(
    cfg,
    defaultConfig,
    (parsed) => ({
      ...defaultConfig,
      ...parsed,
    }),
  );

export const roundCurrency = (value: number): number =>
  Math.round(value * 100) / 100;

export const getActiveFiltersCount = (
  formConfig: CurrentBalanceFormType,
): number => (formConfig.account ? 1 : 0);
