import type { ReactNode } from "react";
import type { FieldValues } from "react-hook-form";

// @sito/dashboard
import type {
  BaseEntityDto,
  UseActionDialog,
  FormDialogPropsType,
  OpenFormDialogParamsType,
  OpenPutDialogParamsType,
  TriggerFormDialogPropsType,
  SoftDeleteScope,
} from "@sito/dashboard-app";
import type { ActionType, SortOrder, Option } from "@sito/dashboard";
import type { ContextMenuPosition } from "@sito/ui";

// types
import type {
  CommonAccountDto,
  CommonCurrencyDto,
  CommonProductDto,
  CommonPurchaseProviderDto,
  CommonTransactionCategoryDto,
  TransactionDto,
  TransactionType,
} from "lib";

export enum TransactionAutoFilterMode {
  All = "all",
  Auto = "auto",
  Manual = "manual",
}

export interface TransactionCardPropsType extends TransactionDto {
  actions: ActionType<TransactionDto>[];
  onClick: (id: number) => void;
  selectionMode?: boolean;
  selected?: boolean;
  onSelect?: (id: number) => void;
  onLongPress?: (id: number) => void;
  swipeDeleteOpen?: boolean;
  onSwipeDelete?: () => void;
  /** Extra details shown under the date (e.g. a product's price). */
  footer?: ReactNode;
  /** Denser row (32px avatar, smaller text) for nested/short lists. */
  compact?: boolean;
  /** Right click (or menu key): open the transaction's context menu. */
  onOpenContextMenu?: (id: number, position: ContextMenuPosition) => void;
}

export interface TransactionFormType
  extends
    Omit<
      TransactionDto,
      | "currency"
      | "deletedAt"
      | "createdAt"
      | "updatedAt"
      | "user"
      | "category"
      | "categories"
      | "purchaseProvider"
      | "products"
    >,
    FieldValues {
  categories: CommonTransactionCategoryDto[];
  purchaseProvider: CommonPurchaseProviderDto | null;
  products: TransactionProductFormItem[];
}

export type UseEditTransactionPropsType = {
  /** Extra work after a successful edit (e.g. refresh a parent view). */
  onSuccess?: () => void | Promise<void>;
};

export type UseQuickAddTransactionPropsType = {
  /** Account preselected in the form (and in scanned drafts). */
  account: CommonAccountDto | null;
};

export type UseReceiptScanPropsType = {
  /** Called with the form values read from the receipt. */
  onDraft: (values: ReceiptFormValues) => void;
};

/** Form fields a scanned receipt can fill. */
export type ReceiptFormValues = Partial<
  Pick<TransactionFormType, "amount" | "date" | "purchaseProvider" | "products">
>;

/** Number inputs hand back strings, so quantity/price accept both. */
export type TransactionProductFormItem = {
  product: CommonProductDto | null;
  quantity: number | string;
  unitPrice: number | string;
};

/** State of a product line when the user picks a product in it. */
export type ProductLastPricePrefillContext = {
  /** Unit price currently in the line. */
  currentPrice: number | string;
  /** Price this line got prefilled with before, if any. */
  prefilledPrice?: number;
  /** Currency of the transaction's account. */
  accountCurrency?: CommonCurrencyDto | null;
};

export type TransactionFormPropsType =
  FormDialogPropsType<TransactionFormType> & {
    lockCategory?: boolean;
    lockAccount?: boolean;
    /** When set, the date is read-only and this explains where to change it. */
    dateLockedInfo?: string;
    account?: CommonAccountDto | null;
    /** Shows "Create «name»" in the category picker. */
    onCreateCategory?: (name: string) => void;
  };

export interface TriggerTransactionPropsType extends TransactionFormPropsType {
  openDialog: (
    params?: number | OpenFormDialogParamsType<TransactionFormType>,
  ) => void;
}

/**
 * Edit transaction dialog: `openDialog` also takes the row's `entity` so the
 * form is seeded from it instead of fetching the transaction again.
 */
export type UseEditTransactionReturnType = Omit<
  UseActionDialog<TransactionDto, TransactionFormType>,
  "openDialog"
> & {
  openDialog: (
    params?:
      number | OpenPutDialogParamsType<TransactionFormType, TransactionDto>,
  ) => void;
};

export type AddTransactionDialogPropsType = TriggerTransactionPropsType;

export type EditTransactionDialogPropsType = TriggerTransactionPropsType;

export type UseAddTransactionActionDialog<TDto extends BaseEntityDto> =
  UseActionDialog<TDto, TransactionFormType> & {
    lockCategory?: boolean;
    lockAccount?: boolean;
  };

export type UseAddTransactionDialogActionPropsType = {
  account: CommonAccountDto | null;
  categories?: CommonTransactionCategoryDto[];
};

export interface AssignTransactionAccountFormType extends FieldValues {
  account: CommonAccountDto | null;
  transactionIds: number[];
}

export type AssignTransactionAccountDialogPropsType =
  TriggerFormDialogPropsType<AssignTransactionAccountFormType>;

export interface AssignTransactionCategoryFormType extends FieldValues {
  categories: CommonTransactionCategoryDto[];
  transactionIds: number[];
}

export type AssignTransactionCategoryDialogPropsType =
  TriggerFormDialogPropsType<AssignTransactionCategoryFormType>;

export interface TransactionsMobileFiltersFormType extends FieldValues {
  auto: TransactionAutoFilterMode;
  category: Option[];
  type: string;
  description: string;
  amount: string;
  dateStart: string;
  dateEnd: string;
  softDeleteScope: SoftDeleteScope;
  deletedAtStart: string;
  deletedAtEnd: string;
  sortingBy: string;
  sortingOrder: SortOrder;
}

export type TransactionTableRowType = TransactionDto & {
  type?: TransactionType;
};

export interface TransactionsMobileFiltersDialogPropsType extends TriggerFormDialogPropsType<TransactionsMobileFiltersFormType> {
  autoFilterOptions: Option[];
  categories: CommonTransactionCategoryDto[];
  hideDeletedEntities?: boolean;
  handleClear: () => void;
}

export enum TransactionActions {
  AssignAccount = "assignAccount",
  AssignCategory = "assignCategory",
}
