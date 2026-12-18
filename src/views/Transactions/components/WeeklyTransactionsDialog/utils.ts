import type { TFunction } from "i18next";

import { getFormattedDateTime } from "@sito/dashboard-app";

import type { TransactionDto } from "lib";
import {
  TransactionType,
  getPrimaryTransactionCategory,
  getTransactionCategories,
} from "lib";

import type { WeeklyTransactionsDateRangeType } from "../../utils";
import { getTransferRouteLabel } from "../../utils/transferRoute";

export const getWeeklyTransactionsRangeLabel = (
  dateRange: WeeklyTransactionsDateRangeType,
): string => `${dateRange.start.slice(0, 10)} - ${dateRange.end.slice(0, 10)}`;

export const getWeeklyTransactionDateLabel = (
  value: TransactionDto["date"],
): string => getFormattedDateTime(String(value ?? ""));

export const getWeeklyTransactionDescriptionLabel = (
  transaction: TransactionDto,
  t: TFunction,
): string => {
  const route = getTransferRouteLabel(transaction, t);
  if (route) return route;

  if (!transaction.description?.length) {
    return t("_entities:base.description.empty");
  }

  if (transaction.auto) {
    return `${t("_entities:transactionCategory.description.init")}: ${transaction.description}`;
  }

  return transaction.description;
};

export const getWeeklyTransactionCategoryLabel = (
  transaction: TransactionDto,
  t: TFunction,
): string => {
  const categories = getTransactionCategories(transaction);

  if (!categories.length) return "-";

  return categories
    .map((category) =>
      category.auto
        ? t("_entities:transactionCategory.name.init")
        : category.name,
    )
    .join(", ");
};

export const getWeeklyTransactionType = (
  transaction: TransactionDto,
): TransactionType =>
  getPrimaryTransactionCategory(transaction)?.type ?? TransactionType.In;

export const getWeeklyTransactionAmountClassName = (
  transaction: TransactionDto,
): string =>
  getWeeklyTransactionType(transaction) === TransactionType.Out
    ? "weekly-transactions-dialog-amount--expense"
    : "weekly-transactions-dialog-amount--income";
