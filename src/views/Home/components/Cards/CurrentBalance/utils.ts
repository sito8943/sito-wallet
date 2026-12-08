import type { UpdateDashboardCardConfigDto } from "lib";
import type { AccountDto, CommonAccountDto } from "lib";
import { sortAccountsByPosition } from "lib";
import type {
  CurrentBalanceFormType,
  StoredCurrentBalanceConfigType,
} from "./types";
import { parseCardConfig } from "../utils";

export const defaultConfig: CurrentBalanceFormType = {
  accounts: [],
  showFiltersAsBadge: false,
  showDebts: false,
  showLastTransactions: false,
};

/**
 * Config keys this card owns; other stored keys survive a save (mergeCardConfig).
 * `account` stays for Android / older builds: it mirrors the first account.
 */
export const CONFIG_KEYS = [
  "accounts",
  "account",
  "showFiltersAsBadge",
  "showDebts",
  "showLastTransactions",
] as const;

export const formToDto = (
  data: CurrentBalanceFormType,
): UpdateDashboardCardConfigDto => {
  const accounts = data.accounts ?? [];
  const stringified = JSON.stringify({
    accounts,
    account: accounts[0] ?? null,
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
  parseCardConfig<StoredCurrentBalanceConfigType, CurrentBalanceFormType>(
    cfg,
    defaultConfig,
    ({ account, ...parsed }) => ({
      ...defaultConfig,
      ...parsed,
      accounts: Array.isArray(parsed.accounts)
        ? parsed.accounts
        : account
          ? [account]
          : [],
    }),
  );

export const roundCurrency = (value: number): number =>
  Math.round(value * 100) / 100;

export const getActiveFiltersCount = (
  formConfig: CurrentBalanceFormType,
): number => formConfig.accounts.length;

/**
 * Accounts a list card shows: the picked ones, or every account when none is
 * picked, in the user's manual order. Picked ids missing from `all` (deleted
 * or hidden) are skipped.
 */
export const selectBalanceAccounts = (
  all: AccountDto[],
  picked: Pick<CommonAccountDto, "id">[],
): AccountDto[] => {
  const ids = new Set(picked.map((account) => account.id));
  return sortAccountsByPosition(
    ids.size === 0 ? all : all.filter((account) => ids.has(account.id)),
  );
};
