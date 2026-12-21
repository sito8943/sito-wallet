import { useTranslation } from "react-i18next";
import { faStore } from "@fortawesome/free-solid-svg-icons";

// components
import { EntityAvatar, Money } from "components";

// lib
import { formatDate } from "lib";

import { formatQuantity } from "../TransactionProductPrice/utils";

import type { PriceHistoryRowPropsType } from "./types";

/** Date, unit price and (in product mode) seller of one purchase. */
export function PriceHistoryRow(props: PriceHistoryRowPropsType) {
  const { row, showSeller, onClick } = props;
  const { t, i18n } = useTranslation();

  const sellerName =
    row.seller?.name ?? t("_pages:transactions.priceHistory.noSeller");
  const date = row.date
    ? formatDate(row.date, i18n.language)
    : t("_pages:transactions.priceHistory.noDate");

  return (
    <li>
      <button
        type="button"
        className="price-history-row"
        onClick={() => onClick(row.transactionId)}
        aria-label={t("_pages:transactions.priceHistory.openTransaction", {
          date,
        })}
      >
        {showSeller && (
          <EntityAvatar
            photo={row.seller?.photo}
            alt={sellerName}
            size="sm"
            shape="circle"
            fallbackIcon={faStore}
          />
        )}
        <span className="price-history-row__info">
          {showSeller && (
            <span className="price-history-row__seller">{sellerName}</span>
          )}
          <span
            className={
              showSeller
                ? "price-history-row__date"
                : "price-history-row__seller"
            }
          >
            {date}
          </span>
        </span>
        <span className="price-history-row__price">
          <span className="price-history-row__unit">
            <Money amount={row.unitPrice} currency={row.currency} />
          </span>
          {row.quantity !== 1 && (
            <span className="price-history-row__quantity">
              {t("_pages:transactions.priceHistory.quantityTotal", {
                quantity: formatQuantity(row.quantity, i18n.language),
              })}{" "}
              <Money amount={row.total} currency={row.currency} />
            </span>
          )}
        </span>
      </button>
    </li>
  );
}
