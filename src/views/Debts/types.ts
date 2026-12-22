import type { Control, FieldValues, UseFormSetValue } from "react-hook-form";

import type { TriggerFormDialogPropsType } from "@sito/dashboard-app";
import type { ActionType, Option, SortOrder } from "@sito/dashboard";

import type {
  CommonAccountDto,
  CommonCurrencyDto,
  CommonTransactionCategoryDto,
  DebtDirection,
  DebtDto,
  DebtPaymentDto,
  FormMode,
} from "lib";

export interface DebtCardPropsType extends DebtDto {
  actions: ActionType<DebtDto>[];
  onClick: (id: number) => void;
  selectionMode?: boolean;
  selected?: boolean;
  onSelect?: (id: number) => void;
  onLongPress?: (id: number) => void;
  swipeDeleteOpen?: boolean;
  onSwipeDelete?: () => void;
}

export interface DebtFormType extends FieldValues {
  id: number;
  counterpartyName: string;
  counterpartyContact: string;
  title: string;
  description: string;
  direction: DebtDirection;
  originalAmount: string;
  currency: CommonCurrencyDto | null;
  issuedAt: string;
  dueAt: string;
}

export interface DebtFormPropsType {
  control?: Control<DebtFormType>;
  isLoading?: boolean;
  setValue?: UseFormSetValue<DebtFormType>;
  mode?: FormMode;
  /** Shows "Create «name»" in the currency picker. */
  onCreateCurrency?: (name: string) => void;
}

export interface DebtsFiltersFormType extends FieldValues {
  currency: CommonCurrencyDto | null;
  direction: string;
  status: Option[];
  counterpartyName: string;
  dueAtStart: string;
  dueAtEnd: string;
  issuedAtStart: string;
  issuedAtEnd: string;
  sortingBy: string;
  sortingOrder: SortOrder;
}

export interface DebtsFiltersDialogPropsType extends TriggerFormDialogPropsType<DebtsFiltersFormType> {
  currencies: CommonCurrencyDto[];
  statusOptions: Option[];
  handleClear: () => void;
}

export interface DebtPaymentFormType extends FieldValues {
  debtId: number;
  amount: string;
  paidAt: string;
  note: string;
  autoCreateTransaction: boolean;
  account: CommonAccountDto | null;
  category: CommonTransactionCategoryDto | null;
}

export interface AddDebtPaymentDialogPropsType extends TriggerFormDialogPropsType<DebtPaymentFormType> {
  selectedDebt: DebtDto | null;
  editingPayment?: boolean;
}

export type EditDebtPaymentDialogPropsType = AddDebtPaymentDialogPropsType;

export interface DebtActivitySidebarPropsType {
  issuedAt?: string | null;
  dueAt?: string | null;
  originalAmount?: number;
  pendingAmount?: number;
  currency?: CommonCurrencyDto | null;
  payments: DebtPaymentDto[];
  paymentsLoading?: boolean;
  paymentsError?: unknown;
  onEditPayment?: (payment: DebtPaymentDto) => void;
  onDeletePayment?: (payment: DebtPaymentDto) => void;
  /** Opens the payment's transaction (only payments with a transactionId). */
  onPaymentClick?: (transactionId: number) => void;
}

export enum DebtAction {
  AddPayment = "addPayment",
  Cancel = "cancel",
}
