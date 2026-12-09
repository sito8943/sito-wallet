import type { SubscriptionRenewalCurrencyDto } from "./SubscriptionRenewalDto";

export interface SubscriptionRenewalTotalDto {
  currency: SubscriptionRenewalCurrencyDto | null;
  amount: number;
  count: number;
}
