import type { CommonCurrencyDto } from "../currency";

/** Currency as the backend sends it (common currency, no rate needed). */
export type SubscriptionRenewalCurrencyDto = Pick<
  CommonCurrencyDto,
  "id" | "name" | "symbol"
>;

export interface SubscriptionRenewalDto {
  subscriptionId: number;
  subscriptionName: string;
  providerName: string | null;
  /** Photo of the subscription provider (optional until the API sends it). */
  providerPhoto?: string | null;
  amount: number;
  currency: SubscriptionRenewalCurrencyDto | null;
  billingFrequency: number | null;
  billingUnit: number | null;
  nextRenewalAt: string;
  /** Amount in the user's base currency; null without base or rate. */
  convertedAmount?: number | null;
}
