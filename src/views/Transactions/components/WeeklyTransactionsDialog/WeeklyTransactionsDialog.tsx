import { useCallback, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";

import type { SortOrder } from "@sito/dashboard";
import { ConfirmationDialog, Dialog, Empty } from "@sito/dashboard-app";
import { TableOptionsProvider } from "@sito/dashboard";

import { QueryError, WalletTable } from "components";
import {
  useDeleteTransactionDialog,
  useWeeklyTransactionsList,
} from "../../hooks";
import { TransactionCard } from "../TransactionCard";
import {
  TransactionContextMenu,
  useTransactionContextMenu,
} from "../TransactionContextMenu";

import {
  WEEKLY_TRANSACTIONS_DIALOG_CLASS_NAME,
  WEEKLY_TRANSACTIONS_TABLE_INITIAL_STATE,
} from "./constants";
import type { WeeklyTransactionsDialogPropsType } from "./types";
import { EntityName, useParseColumns } from "lib";
import type { TransactionTableRowType } from "../../types";
import { getWeeklyTransactionsTableColumns } from "./tableColumns";
import { sortWeeklyTransactions } from "./sort";
import { getWeeklyTransactionsRangeLabel } from "./utils";

import "./styles.css";
import { DelayedLoading } from "components/DelayedLoading";

export const WeeklyTransactionsDialog = (
  props: WeeklyTransactionsDialogPropsType,
) => {
  const {
    open,
    onClose,
    accountId,
    title,
    type,
    weekScope = "current",
    getActions,
    onTransactionClick,
  } = props;

  const { t } = useTranslation();

  const deleteTransaction = useDeleteTransactionDialog();
  const openDeleteTransaction = deleteTransaction.onClick;
  const handleDeleteTransaction = useCallback(
    (transactionId: number) => openDeleteTransaction([transactionId]),
    [openDeleteTransaction],
  );
  const contextMenu = useTransactionContextMenu({
    onDelete: handleDeleteTransaction,
  });

  const { data, isLoading, error, dateRange } = useWeeklyTransactionsList({
    accountId,
    open,
    type,
    weekScope,
  });

  const items = useMemo<TransactionTableRowType[]>(
    () => data?.items ?? [],
    [data?.items],
  );
  const [sortProperty, setSortProperty] = useState<string>(
    WEEKLY_TRANSACTIONS_TABLE_INITIAL_STATE.sortingBy,
  );
  const [sortOrder, setSortOrder] = useState<SortOrder>(
    WEEKLY_TRANSACTIONS_TABLE_INITIAL_STATE.sortingOrder,
  );

  const weeklyColumns = useMemo(
    () => getWeeklyTransactionsTableColumns(t),
    [t],
  );

  const { columns } = useParseColumns<TransactionTableRowType>(
    weeklyColumns,
    EntityName.Transaction,
    ["id", "createdAt", "updatedAt", "deletedAt", "softDeleteScope"],
  );

  const sortedItems = useMemo(
    () => sortWeeklyTransactions(items, sortProperty, sortOrder, t),
    [items, sortOrder, sortProperty, t],
  );

  const dateRangeLabel = getWeeklyTransactionsRangeLabel(dateRange);

  return (
    <Dialog
      open={open}
      handleClose={onClose}
      title={title}
      className={WEEKLY_TRANSACTIONS_DIALOG_CLASS_NAME}
    >
      <div className="weekly-transactions-dialog-content">
        <p className="weekly-transactions-dialog-period">{dateRangeLabel}</p>

        {isLoading ? (
          <DelayedLoading className="weekly-transactions-dialog-loading" />
        ) : error ? (
          <QueryError error={error} />
        ) : !items.length ? (
          <Empty message={t("_pages:transactions.empty")} />
        ) : (
          <>
            <TableOptionsProvider
              initialState={WEEKLY_TRANSACTIONS_TABLE_INITIAL_STATE}
            >
              <div className="weekly-transactions-table-wrapper weekly-transactions-table-wrapper--desktop">
                <WalletTable<TransactionTableRowType>
                  total={sortedItems.length}
                  data={sortedItems}
                  entity={EntityName.Transaction}
                  columns={columns}
                  isLoading={false}
                  contentClassName="weekly-transactions-table-content"
                  filterOptions={{
                    button: {
                      hide: true,
                    },
                  }}
                  actions={(row) => getActions(row)}
                  onSort={(property, order) => {
                    setSortProperty(property);
                    setSortOrder(order);
                  }}
                />
              </div>
            </TableOptionsProvider>

            <div className="weekly-transactions-dialog-mobile-list weekly-transactions-dialog-mobile-list--mobile">
              {items.map((transaction) => (
                <TransactionCard
                  key={transaction.id}
                  {...transaction}
                  actions={getActions(transaction)}
                  onClick={onTransactionClick}
                  onOpenContextMenu={contextMenu.openMenu}
                />
              ))}
            </div>
          </>
        )}
      </div>
      <TransactionContextMenu {...contextMenu.menuProps} />
      <ConfirmationDialog {...deleteTransaction} containerClassName="!z-60" />
    </Dialog>
  );
};
