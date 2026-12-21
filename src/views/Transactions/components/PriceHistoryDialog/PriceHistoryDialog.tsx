import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { faCube, faTags } from "@fortawesome/free-solid-svg-icons";

import { Dialog, Empty } from "@sito/dashboard-app";

// components
import { EntityAvatar, QueryError } from "components";
import { DelayedLoading } from "components/DelayedLoading";

// lib
import type { FilterTransactionDto } from "lib";
import { getProductLabel } from "lib";

import { useEditTransaction } from "../../hooks/useEditTransaction";
import { CATALOG_TRANSACTIONS_LIMIT } from "../../hooks/useCatalogTransactionsDialog/constants";
import { EditTransactionDialog } from "../EditTransactionDialog";
import { useRecentTransactions } from "../RecentTransactionsDialog/useRecentTransactions";

import { PriceHistoryRow } from "./PriceHistoryRow";
import type { PriceHistoryDialogPropsType } from "./types";
import { getPriceHistoryRows, groupPriceHistoryByProduct } from "./utils";

import "./styles.css";

/**
 * Price history of a product (one row per purchase, with the seller) or of a
 * seller (its products, each with every price paid). Rows open the
 * transaction.
 */
export function PriceHistoryDialog(props: PriceHistoryDialogPropsType) {
  const { open, onClose, mode, targetId, title } = props;
  const { t, i18n } = useTranslation();

  const editTransaction = useEditTransaction();

  const filters = useMemo<FilterTransactionDto>(
    () =>
      mode === "product"
        ? { productId: targetId ?? undefined }
        : { purchaseProviderId: targetId ?? undefined },
    [mode, targetId],
  );
  const { data, isLoading, error } = useRecentTransactions({
    open,
    enabled: targetId != null,
    filters,
    limit: CATALOG_TRANSACTIONS_LIMIT,
  });

  const rows = useMemo(
    () =>
      data
        ? getPriceHistoryRows(
            data,
            mode === "product" ? (targetId ?? undefined) : undefined,
          )
        : undefined,
    [data, mode, targetId],
  );
  const groups = useMemo(
    () =>
      mode === "seller" && rows
        ? groupPriceHistoryByProduct(rows, i18n.language)
        : undefined,
    [i18n.language, mode, rows],
  );

  const renderRows = (list: NonNullable<typeof rows>) => (
    <ul className="price-history-dialog__rows">
      {list.map((row) => (
        <PriceHistoryRow
          key={`${row.transactionId}-${row.id}`}
          row={row}
          showSeller={mode === "product"}
          onClick={editTransaction.openDialog}
        />
      ))}
    </ul>
  );

  return (
    <Dialog
      open={open}
      handleClose={onClose}
      mobileFullScreen
      title={title}
      className="price-history-dialog"
    >
      <div className="price-history-dialog__content">
        {isLoading ? (
          <DelayedLoading className="price-history-dialog__loading" />
        ) : error ? (
          <QueryError error={error} />
        ) : !rows?.length ? (
          <Empty
            message={t(
              mode === "product"
                ? "_pages:transactions.priceHistory.emptyProduct"
                : "_pages:transactions.priceHistory.emptySeller",
            )}
            iconProps={{ icon: faTags }}
          />
        ) : groups ? (
          <div className="price-history-dialog__scroll">
            {groups.map((group) => {
              const label = group.product ? getProductLabel(group.product) : "";
              return (
                <section key={group.productId} className="price-history-group">
                  <h3 className="price-history-group__title">
                    <EntityAvatar
                      photo={group.product?.photo}
                      alt={label}
                      size="xs"
                      fallbackIcon={faCube}
                    />
                    <span className="price-history-group__name">{label}</span>
                  </h3>
                  {renderRows(group.rows)}
                </section>
              );
            })}
          </div>
        ) : (
          <div className="price-history-dialog__scroll">{renderRows(rows)}</div>
        )}
      </div>

      <EditTransactionDialog {...editTransaction} containerClassName="!z-60" />
    </Dialog>
  );
}
