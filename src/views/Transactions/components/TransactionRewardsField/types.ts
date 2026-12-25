import type { Control } from "react-hook-form";

// lib
import type { AccountRewardsRuleDto, CommonAccountDto } from "lib";

import type { TransactionFormType } from "../../types";

export type TransactionRewardsFieldPropsType = {
  control: Control<TransactionFormType>;
  /** Accounts of the picker: they carry the earning rule of each card. */
  accounts: CommonAccountDto[];
  isLoading?: boolean;
};

/** Form values that decide whether a transaction earns points. */
export type RewardsEligibilityContext = {
  rule: AccountRewardsRuleDto | null | undefined;
  categories: TransactionFormType["categories"] | undefined;
  date: string | null | undefined;
  /** Points of the saved transaction; null/undefined = none, or a new one. */
  savedPoints: number | null | undefined;
};
