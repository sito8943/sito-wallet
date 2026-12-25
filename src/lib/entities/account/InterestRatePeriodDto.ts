import type { InterestRateBandDto } from "./InterestRateBandDto";

/** Rate bands valid from `from` (YYYY-MM-DD, included) until the next period. */
export interface InterestRatePeriodDto {
  from: string;
  bands: InterestRateBandDto[];
}
