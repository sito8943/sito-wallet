export interface AddSubscriptionProviderDto {
  name: string;
  description?: string | null;
  website?: string | null;
  photo?: string | null;
  /** Linked seller. On update: absent keeps it, 0 clears it, an id sets it. */
  purchaseProviderId?: number | null;
}
