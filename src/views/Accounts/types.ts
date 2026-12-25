import type { ReactNode } from "react";
import type { FieldValues } from "react-hook-form";

// @sito/dashboard-app
import type {
  ConfirmationDialogPropsType,
  FormDialogPropsType,
  TriggerFormDialogPropsType,
} from "@sito/dashboard-app";
// @sito/dashboard
import type { ActionType } from "@sito/dashboard";

// lib
import type {
  AccountDto,
  AccountInterestConfigDto,
  AccountRewardsConfigDto,
  AccountRewardsDto,
  AdjustRewardsMode,
  CommonAccountDto,
} from "lib";

export interface AccountCardPropsType extends Omit<
  Partial<AccountDto>,
  "name"
> {
  actions: ActionType<AccountDto>[];
  onClick?: (id: number) => void;
  selectionMode?: boolean;
  selected?: boolean;
  onSelect?: (id: number) => void;
  onLongPress?: (id: number) => void;
  swipeDeleteOpen?: boolean;
  onSwipeDelete?: () => void;
  containerClassName?: string;
  showTypeResume?: boolean;
  showCurrency?: boolean;
  name: string | ReactNode;
  hideDescription?: boolean;
}

/** Raw form value: inputs/selects emit strings, DTOs bring numbers. */
export type AccountInterestFormValue = number | string | null | undefined;

/** One rate band as typed in the form. */
export type InterestRateBandFormType = {
  /** Ignored in the last band, which covers the rest of the balance. */
  upTo: AccountInterestFormValue;
  rate: AccountInterestFormValue;
  aer: AccountInterestFormValue;
};

/** Rate bands from a date (YYYY-MM-DD, "" until picked). */
export type InterestRatePeriodFormType = {
  from: string;
  bands: InterestRateBandFormType[];
};

/** Interest fields as held by the account form (coerced on submit). */
export type AccountInterestFormType = {
  [
    K in Exclude<keyof AccountInterestConfigDto, "interestRatePeriods">
  ]?: AccountInterestFormValue;
} & {
  interestRatePeriods?: InterestRatePeriodFormType[] | null;
};

/** Raw rewards value: inputs/selects emit strings, DTOs bring numbers. */
export type AccountRewardsFormValue = number | string | null | undefined;

/** Rewards fields as held by the account form (coerced on submit). */
export type AccountRewardsFormType = {
  [K in keyof AccountRewardsConfigDto]?: AccountRewardsFormValue;
};

export interface AccountFormType
  extends
    Omit<
      AccountDto,
      | "deletedAt"
      | "createdAt"
      | "updatedAt"
      | "user"
      | keyof AccountInterestConfigDto
      | keyof AccountRewardsConfigDto
    >,
    AccountInterestFormType,
    AccountRewardsFormType,
    FieldValues {
  userId: number;
}

export type AccountFormPropsType = FormDialogPropsType<AccountFormType> & {
  /** Shows "Create «name»" in the currency picker. */
  onCreateCurrency?: (name: string) => void;
};

export type AddAccountDialogPropsType = FormDialogPropsType<AccountFormType>;

export type EditAccountDialogPropsType = FormDialogPropsType<AccountFormType>;

export interface AdjustBalanceFormType {
  newBalance: string;
  description: string;
}

/** What the adjust-balance dialog needs; callers without a full AccountDto
 * (e.g. dashboard cards) can pass just these. */
export type AdjustBalanceAccountType = Pick<
  AccountDto,
  "id" | "balance" | "currency"
>;

export interface AdjustBalanceDialogPropsType extends TriggerFormDialogPropsType<AdjustBalanceFormType> {
  confirmationProps?: ConfirmationDialogPropsType;
  selectedAccount: AdjustBalanceAccountType | null;
}

export interface AdjustRewardsFormType extends FieldValues {
  mode: AdjustRewardsMode;
  /** Points to add/redeem (Delta) or the bank's balance (Balance). */
  amount: string;
}

/** What the adjust-points dialog needs: the account and its rewards data. */
export type AdjustRewardsAccountType = {
  id: number;
  rewards: Pick<AccountRewardsDto, "name" | "balance" | "earned">;
};

export interface AdjustRewardsDialogPropsType extends TriggerFormDialogPropsType<AdjustRewardsFormType> {
  selectedAccount: AdjustRewardsAccountType | null;
}

export interface TransferFormType extends FieldValues {
  destinationAccount: CommonAccountDto | null;
  amount: string;
  date: string;
  description: string;
}

export interface TransferDialogPropsType extends FormDialogPropsType<TransferFormType> {
  sourceAccount: AccountDto | null;
  accounts: CommonAccountDto[];
}

export enum AccountActions {
  ViewTransactions = "viewTransactions",
  AddTransaction = "addTransaction",
  SyncAccount = "syncAccount",
  AdjustBalance = "adjustBalance",
  Transfer = "transfer",
  AdjustRewards = "adjustRewards",
}
