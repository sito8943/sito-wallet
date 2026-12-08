import type { FieldValues } from "react-hook-form";

// lib
import type {
  AccountDto,
  CommonAccountDto,
  UpdateDashboardCardConfigDto,
} from "lib";
import type { DashboardCardItemPropsType } from "../types";

export type {
  ConfigFormDialogPropsType,
  DashboardCardDragHandlePropsType,
} from "../types";

export type CurrentBalancePropsType = DashboardCardItemPropsType;

export interface CurrentBalanceFormType
  extends
    Omit<UpdateDashboardCardConfigDto, "config" | "userId" | "id">,
    FieldValues {
  /** Empty = all the user's accounts. */
  accounts: CommonAccountDto[];
  showFiltersAsBadge: boolean;
  showDebts: boolean;
  showLastTransactions: boolean;
}

/** Stored config: `account` is the legacy single-account key. */
export type StoredCurrentBalanceConfigType = Partial<CurrentBalanceFormType> & {
  account?: CommonAccountDto | null;
};

export type ActiveFiltersPropsType = {
  accounts: CommonAccountDto[];
};

export type AccountsBalanceListPropsType = {
  accounts: AccountDto[];
  isLoading: boolean;
};
