import { useMemo } from "react";
import { useTranslation } from "react-i18next";

// icons
import { faImage } from "@fortawesome/free-solid-svg-icons";

// @sito/dashboard-app
import type { Option } from "@sito/dashboard-app";
import { Dialog, Empty, SelectInput } from "@sito/dashboard-app";

// hooks
import { useMyProfile, useSubscriptionsRenewalsForecast } from "hooks";
import { useCurrenciesCommon } from "hooks/queries/useCurrenciesCommon";

// components
import { EntityAvatar, Money, QueryError } from "components";

// types
import type { SpendPeriod, SubscriptionSpendDialogPropsType } from "./types";

// utils
import {
  buildPeriodQuery,
  buildSpendSummary,
  getPeriodOptions,
  isCustomPeriod,
} from "./utils";
import { resolveTimezone } from "views/Home/components/Cards/SubscriptionForecast/utils";

import "./styles.css";

const CUSTOM_PERIOD_KEYS: Record<string, string> = {
  NEXT_30_DAYS: "next30Days",
  NEXT_3_MONTHS: "next3Months",
  NEXT_6_MONTHS: "next6Months",
  NEXT_12_MONTHS: "next12Months",
  REST_OF_YEAR: "restOfYear",
};

const PRESET_KEYS: Record<string, string> = {
  CURRENT_WEEK: "CurrentWeek",
  NEXT_WEEK: "NextWeek",
  LAST_WEEK: "LastWeek",
  CURRENT_MONTH: "CurrentMonth",
  NEXT_MONTH: "NextMonth",
  LAST_MONTH: "LastMonth",
  CURRENT_YEAR: "CurrentYear",
  NEXT_YEAR: "NextYear",
  LAST_YEAR: "LastYear",
};

export const SubscriptionSpendDialog = (
  props: SubscriptionSpendDialogPropsType,
) => {
  const { open, closeDialog, period, onPeriodChange } = props;
  const { t } = useTranslation();
  const timezone = useMemo(() => resolveTimezone(), []);

  // Re-anchored each time the dialog opens so "next 30 days" starts today.
  const query = useMemo(
    () => buildPeriodQuery(period, new Date(), timezone),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [period, timezone, open],
  );

  // Keep the previous period's numbers while the new one loads, so the
  // content never collapses to a loading state.
  const { data, isLoading, error } = useSubscriptionsRenewalsForecast(query, {
    enabled: open,
    keepPrevious: true,
  });
  const { data: currencies } = useCurrenciesCommon();
  const { data: profile } = useMyProfile();

  const summary = useMemo(
    () => buildSpendSummary(data, currencies, profile?.baseCurrencyId),
    [data, currencies, profile?.baseCurrencyId],
  );

  const options = useMemo(
    () =>
      getPeriodOptions(period).map((item) => ({
        id: item,
        value: isCustomPeriod(item)
          ? t(`_pages:subscriptions.spend.periods.${CUSTOM_PERIOD_KEYS[item]}`)
          : t(
              `_entities:subscriptionRenewal.range.values.${PRESET_KEYS[item]}`,
            ),
      })) as Option[],
    [period, t],
  );

  const resolveCurrency = (name: string | null) => {
    if (!name) return { name: "", symbol: "" };
    const match = currencies?.find((currency) => currency.name === name);
    return { name, symbol: match?.symbol ?? "" };
  };

  const hasRenewals = summary.rows.length > 0;
  const showConverted = !!summary.baseCurrency;

  return (
    <Dialog
      open={open}
      handleClose={closeDialog}
      mobileFullScreen
      title={t("_pages:subscriptions.spend.title")}
      className="subscription-spend-dialog"
    >
      <div className="subscription-spend-body">
        <SelectInput
          options={options}
          value={period}
          onChange={(e) => onPeriodChange(e.target.value as SpendPeriod)}
          label={t("_pages:subscriptions.spend.period")}
        />
        {error ? (
          <QueryError error={error} compact />
        ) : (
          <>
            <div className="subscription-spend-total base-border">
              <p className="subscription-spend-total-amount poppins">
                {showConverted ? (
                  <Money
                    amount={summary.total}
                    currency={summary.baseCurrency}
                    loading={isLoading}
                  />
                ) : isLoading ? (
                  "…"
                ) : (
                  "–"
                )}
              </p>
              <p className="subscription-spend-total-meta">
                {t("_pages:subscriptions.spend.charges", {
                  count: summary.count,
                })}
              </p>
            </div>
            {!showConverted && !isLoading ? (
              <p className="subscription-spend-notice">
                {t("_pages:subscriptions.spend.noBaseCurrency")}
              </p>
            ) : null}
            {summary.missingRateCurrencies.length > 0 ? (
              <p className="subscription-spend-notice">
                {t("_pages:subscriptions.spend.missingRates", {
                  currencies: summary.missingRateCurrencies.join(", "),
                })}
              </p>
            ) : null}
            {!isLoading && !hasRenewals ? (
              <Empty message={t("_pages:subscriptions.spend.empty")} />
            ) : (
              <ul className="subscription-spend-list">
                {summary.rows.map((row) => {
                  const own = resolveCurrency(row.currency);
                  const converted =
                    showConverted &&
                    row.baseAmount !== null &&
                    row.currency !== summary.baseCurrency?.name;
                  return (
                    <li
                      key={row.subscriptionId}
                      className="subscription-spend-item base-border"
                    >
                      <div className="subscription-spend-item-copy">
                        <p className="subscription-spend-item-title poppins">
                          {row.name}
                        </p>
                        <p className="subscription-spend-item-meta">
                          {row.providerName ? (
                            <>
                              <EntityAvatar
                                photo={row.providerPhoto}
                                size="xs"
                                fallbackIcon={faImage}
                              />
                              <span>{row.providerName}</span>
                              <span aria-hidden>·</span>
                            </>
                          ) : null}
                          <span>
                            {t("_pages:subscriptions.spend.charges", {
                              count: row.count,
                            })}
                          </span>
                        </p>
                      </div>
                      <div className="subscription-spend-item-side">
                        <p className="subscription-spend-item-amount poppins">
                          {row.baseAmount !== null && summary.baseCurrency ? (
                            <Money
                              amount={row.baseAmount}
                              currency={summary.baseCurrency}
                            />
                          ) : (
                            <Money amount={row.amount} currency={own} />
                          )}
                        </p>
                        {converted ? (
                          <p className="subscription-spend-item-original">
                            <Money amount={row.amount} currency={own} />
                          </p>
                        ) : null}
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </>
        )}
      </div>
    </Dialog>
  );
};
