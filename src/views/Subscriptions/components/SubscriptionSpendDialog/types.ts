import type { RenewalRangePreset } from "lib";

export type SpendCustomPeriod =
  | "NEXT_30_DAYS"
  | "NEXT_3_MONTHS"
  | "NEXT_6_MONTHS"
  | "NEXT_12_MONTHS"
  | "REST_OF_YEAR";

export type SpendPeriod = RenewalRangePreset | SpendCustomPeriod;

export type SpendCurrency = { id: number; name: string; symbol: string };

export type SpendRow = {
  subscriptionId: number;
  name: string;
  providerName: string | null;
  providerPhoto?: string | null;
  /** Charges that fall inside the period. */
  count: number;
  /** Sum in the subscription's own currency. */
  amount: number;
  currency: SpendCurrency | null;
  /** Sum in the base currency; null when there is no rate for it. */
  baseAmount: number | null;
};

export type SpendSummary = {
  baseCurrency: SpendCurrency | null;
  /** Total in the base currency (only converted rows). */
  total: number;
  count: number;
  rows: SpendRow[];
  /** Currencies that could not be converted (no rate / no base currency). */
  missingRateCurrencies: string[];
};

export type SubscriptionSpendDialogPropsType = {
  open: boolean;
  closeDialog: () => void;
  period: SpendPeriod;
  onPeriodChange: (period: SpendPeriod) => void;
};
