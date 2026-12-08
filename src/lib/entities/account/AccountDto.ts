// @sito/dashboard-app
import type { BaseEntityDto, CommonUserDto } from "@sito/dashboard-app";

// lib
import type { CommonCurrencyDto } from "lib";
import type { AccountType } from "./AccountType";
import type { AccountInterestConfigDto } from "./AccountInterestConfigDto";
import type { AccountRewardsConfigDto } from "./AccountRewardsConfigDto";
import type { TransactionDto } from "../transaction/TransactionDto";

export interface AccountDto
  extends BaseEntityDto, AccountInterestConfigDto, AccountRewardsConfigDto {
  name: string;
  /** Manual order set from the Android app (lower first); may be absent. */
  position?: number;
  description: string;
  currency: CommonCurrencyDto | null;
  type: AccountType;
  bankName?: string;
  user: CommonUserDto | null;
  balance: number;
  pendingDebts?: number | null;
  lastTransactions?: TransactionDto[];
  /** Manual points correction (read-only: ignored by add/update). */
  rewardsAdjustment?: number | null;
  /** Read-only: current points balance (Card with rewards), null otherwise. */
  rewardsBalance?: number | null;
  /** Categories (or groups) whose spends earn no points; empty for non-card. */
  rewardsExcludedCategoryIds?: number[];
  /** OUT category (ALLOCATION group) that receives this account's savings; null = none. */
  allocationCategoryId?: number | null;
}
