import type { SubscriptionRenewalDto } from "./SubscriptionRenewalDto";
import type { SubscriptionRenewalTotalDto } from "./SubscriptionRenewalTotalDto";

export interface SubscriptionRenewalForecastDto {
  from: string;
  to: string;
  count: number;
  totals: SubscriptionRenewalTotalDto[];
  renewals: SubscriptionRenewalDto[];
  /** Base currency of the user; null when none is set. */
  baseCurrency?: { id: number; name: string; symbol: string } | null;
  /** Sum of the converted amounts in the base currency; null without base. */
  totalInBase?: number | null;
  /** Currencies of the renewals that have no exchange rate to the base. */
  missingRateCurrencyIds?: number[];
}
