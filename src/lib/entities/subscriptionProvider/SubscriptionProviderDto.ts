import type { BaseEntityDto } from "@sito/dashboard-app";

export interface SubscriptionProviderDto extends BaseEntityDto {
  name: string;
  description?: string | null;
  website?: string | null;
  photo?: string | null;
  /** Linked seller (purchase provider), if any. */
  purchaseProviderId?: number | null;
}
