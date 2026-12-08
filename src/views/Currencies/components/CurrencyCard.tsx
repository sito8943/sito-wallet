import { useTranslation } from "react-i18next";
import { classNames } from "@sito/dashboard-app";

// components
import { ItemCard, ItemCardTitle } from "components";

// types
import type { CurrencyCardPropsType } from "../types";

import "./styles.css";

export function CurrencyCard(props: CurrencyCardPropsType) {
  const { t } = useTranslation();

  const {
    id,
    onClick,
    onSelect,
    onLongPress,
    selectionMode,
    selected,
    actions,
    name,
    description,
    symbol,
    exchangeRate,
    deletedAt,
    swipeDeleteOpen,
    onSwipeDelete,
  } = props;
  const deleted = !!deletedAt;
  const hasSymbol = !!symbol?.length;

  return (
    <ItemCard
      title={
        <div className="currency-card-title-row">
          <div className="currency-card-title-main">
            <ItemCardTitle>{name}</ItemCardTitle>
            {hasSymbol ? (
              <span className="currency-card-symbol-inline">({symbol})</span>
            ) : null}
          </div>
          {hasSymbol ? (
            <span className="currency-card-symbol-badge">{symbol}</span>
          ) : null}
        </div>
      }
      deleted={deleted}
      name={t("_pages:currencies.forms.edit")}
      aria-label={t("_pages:currencies.forms.editAria")}
      onClick={() => onClick(id)}
      selectionMode={selectionMode}
      selected={selected}
      onToggleSelection={() => onSelect?.(id)}
      onLongPressSelection={() => onLongPress?.(id)}
      actions={actions}
      swipeDeleteOpen={swipeDeleteOpen}
      onSwipeDelete={onSwipeDelete}
      className="currency-card-content"
      containerClassName="currency-card-container"
    >
      {exchangeRate ? (
        <p className="currency-card-rate">
          {t("_entities:currency.exchangeRate.display", { rate: exchangeRate })}
        </p>
      ) : null}
      {description ? (
        <p
          className={classNames(
            "currency-card-description",
            deleted && "currency-card-description--deleted",
          )}
        >
          {description}
        </p>
      ) : null}
    </ItemCard>
  );
}
