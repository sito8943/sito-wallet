import type { ContextMenuPosition } from "@sito/ui";

export type OpenTransactionContextMenu = (
  transactionId: number,
  position: ContextMenuPosition,
) => void;

export type UseTransactionContextMenuPropsType = {
  /** Runs when the user picks "Delete" (e.g. opens the confirmation). */
  onDelete: (transactionId: number) => void;
};

export type TransactionContextMenuPropsType = {
  open: boolean;
  position: ContextMenuPosition;
  onClose: () => void;
  onDelete: () => void;
};

export type UseTransactionContextMenuReturnType = {
  /** Pass to `TransactionCard`'s `onOpenContextMenu`. */
  openMenu: OpenTransactionContextMenu;
  /** Spread on `TransactionContextMenu`. */
  menuProps: TransactionContextMenuPropsType;
};
