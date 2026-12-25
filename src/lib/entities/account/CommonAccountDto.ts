import type { BaseCommonEntityDto } from "@sito/dashboard-app";
import type { CommonCurrencyDto } from "lib";
import type { AccountRewardsRuleDto } from "./AccountRewardsRuleDto";
import type { AccountType } from "./AccountType";

export interface CommonAccountDto extends BaseCommonEntityDto {
  name: string;
  /** Manual order set from the Android app (lower first); may be absent. */
  position?: number;
  currency: CommonCurrencyDto | null;
  /** Sent by the backend so pickers can filter (e.g. Saving accounts only). */
  type?: AccountType;
  /** True for Card accounts with a rewards program configured. */
  rewardsConfigured?: boolean;
  /** Rewards program name (e.g. "RevPoints"); null when not set. */
  rewardsName?: string | null;
  /** Only in the common accounts list, for cards with rewards. */
  rewardsRule?: AccountRewardsRuleDto | null;
}
