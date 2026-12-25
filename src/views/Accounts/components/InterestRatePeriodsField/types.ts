// types
import type {
  AccountInterestFormValue,
  InterestRatePeriodFormType,
} from "../../types";

/** Why a schedule can't be saved; keys of `interest.periods.errors`. */
export type RatePeriodsError =
  | "baseRateRequired"
  | "fromRequired"
  | "fromDuplicated"
  | "upToRequired"
  | "upToOrder"
  | "rateRequired"
  | "rateRange"
  | "decimals";

export type InterestRatePeriodsFieldPropsType = {
  value?: InterestRatePeriodFormType[] | null;
  onChange: (periods: InterestRatePeriodFormType[]) => void;
  /** Error found when saving the account. */
  error?: string;
  /** Rates of the account, copied into the first period. */
  baseRate: AccountInterestFormValue;
  baseAer: AccountInterestFormValue;
  isLoading?: boolean;
};

export type InterestRatePeriodPropsType = {
  index: number;
  period: InterestRatePeriodFormType;
  onChange: (period: InterestRatePeriodFormType) => void;
  onRemove: () => void;
  isLoading?: boolean;
};
