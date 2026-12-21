import type { TransactionDto } from "lib";
import { getProductLabel } from "lib";

import type { PriceHistoryGroupType, PriceHistoryRowType } from "./types";

const toNumber = (value: number | string | null | undefined) =>
  Number(value) || 0;

/**
 * Every product line of the transactions (only `productId`'s when given),
 * keeping the transactions' order (newest first).
 */
export const getPriceHistoryRows = (
  transactions: TransactionDto[],
  productId?: number,
): PriceHistoryRowType[] =>
  transactions.flatMap((transaction) =>
    (transaction.products ?? [])
      .filter(
        (line) =>
          !!line.product &&
          (productId == null || line.product.id === productId),
      )
      .map((line) => {
        const quantity = toNumber(line.quantity);
        const unitPrice = toNumber(line.unitPrice);
        return {
          id: line.id,
          transactionId: transaction.id,
          date: transaction.date,
          seller: transaction.purchaseProvider ?? null,
          product: line.product,
          currency: transaction.account?.currency ?? null,
          unitPrice,
          quantity,
          total: Math.round(quantity * unitPrice * 100) / 100,
        };
      }),
  );

/** Rows grouped by product, groups sorted by product label. */
export const groupPriceHistoryByProduct = (
  rows: PriceHistoryRowType[],
  locale: string,
): PriceHistoryGroupType[] => {
  const groups = new Map<number, PriceHistoryGroupType>();
  for (const row of rows) {
    const productId = row.product?.id ?? 0;
    const group = groups.get(productId);
    if (group) group.rows.push(row);
    else
      groups.set(productId, { productId, product: row.product, rows: [row] });
  }
  return [...groups.values()].sort((a, b) =>
    (a.product ? getProductLabel(a.product) : "").localeCompare(
      b.product ? getProductLabel(b.product) : "",
      locale,
    ),
  );
};
