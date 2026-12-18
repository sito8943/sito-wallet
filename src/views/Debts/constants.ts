import { SortOrder } from "@sito/dashboard";

import { DebtDirection, DebtStatus } from "lib";

export const DEFAULT_DEBT_DIRECTION: DebtDirection = DebtDirection.Receivable;
export const DEFAULT_DEBT_FILTER_SORTING_BY = "id";
export const DEFAULT_DEBT_FILTER_SORTING_ORDER = SortOrder.DESC;

export const DEBT_STATUS_BADGE_CLASSNAME: Record<DebtStatus, string> = {
  [DebtStatus.Open]: "debt-card-status--open",
  [DebtStatus.PartiallyPaid]: "debt-card-status--partially-paid",
  [DebtStatus.Paid]: "debt-card-status--paid",
  [DebtStatus.Cancelled]: "debt-card-status--cancelled",
};

/** i18n values that are already formatted text (no HTML escaping). */
export const RAW_INTERPOLATION = { escapeValue: false } as const;
