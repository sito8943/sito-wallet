import type { TFunction } from "i18next";

import type { TransactionDto } from "lib";
import { getPrimaryTransactionCategory, TransactionType } from "lib";

export type TransferRouteType = { from: string; to: string };

type TransferRouteSourceType = Pick<
  TransactionDto,
  | "account"
  | "categories"
  | "category"
  | "description"
  | "transferPeerAccountName"
>;

/**
 * Descriptions nobody typed: the server's "Transfer to/from X" and the web
 * transfer dialog's default ("Transfer between accounts", in en and es).
 */
const AUTO_TRANSFER_DESCRIPTION =
  /^(Transfer (to|from)\s|Transfer between accounts$|Transferencia entre cuentas$)/i;

/**
 * Out and in account of a transfer between own accounts, or null when the
 * transaction has no transfer peer. Direction: the system transfer category,
 * else the type (expense = outgoing), as in the Android app.
 */
export const transferRoute = (
  transaction: TransferRouteSourceType,
): TransferRouteType | null => {
  const peerName = transaction.transferPeerAccountName;
  const accountName = transaction.account?.name;
  if (!peerName || !accountName) return null;

  const category = getPrimaryTransactionCategory(transaction);
  const outgoing =
    category?.systemKey === "TRANSFER_OUT"
      ? true
      : category?.systemKey === "TRANSFER_IN"
        ? false
        : (category?.type ?? TransactionType.Out) === TransactionType.Out;

  return outgoing
    ? { from: accountName, to: peerName }
    : { from: peerName, to: accountName };
};

/** True for the "Transfer to X" / "Transfer from Y" text the server fills in. */
export const isAutoTransferDescription = (
  description?: string | null,
): boolean => !!description && AUTO_TRANSFER_DESCRIPTION.test(description);

/**
 * "From A to B", plus " · description" when the user wrote one; the server's
 * auto descriptions count as none. Null without a transfer peer.
 */
export const getTransferRouteLabel = (
  transaction: TransferRouteSourceType,
  t: TFunction,
): string | null => {
  const route = transferRoute(transaction);
  if (!route) return null;

  const label = t("_entities:transaction.transfer.route", route);
  const description = transaction.description?.trim();
  if (!description || isAutoTransferDescription(description)) return label;
  return `${label} · ${description}`;
};
