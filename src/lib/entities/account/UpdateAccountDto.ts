import type { DeleteDto } from "@sito/dashboard-app";
import type { AccountType } from "./AccountType";
import type { AccountInterestConfigDto } from "./AccountInterestConfigDto";
import type { AccountRewardsConfigDto } from "./AccountRewardsConfigDto";

export interface UpdateAccountDto
  extends DeleteDto, AccountInterestConfigDto, AccountRewardsConfigDto {
  name: string;
  description: string;
  type: AccountType;
  bankName?: string;
  currencyId: number;
  userId: number;
  /**
   * Transaction categories (or groups) whose spends earn no points.
   * Create: null/absent = none. Update: null/absent = keep, [] = clear.
   */
  rewardsExcludedCategoryIds?: number[] | null;
  /** OUT category (ALLOCATION group) that receives this account's savings; null = none. */
  /** null/absent = keep, 0 = clear, id = set. */
  allocationCategoryId?: number | null;
}
