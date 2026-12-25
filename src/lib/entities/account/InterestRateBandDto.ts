/** Rate for one slice of the balance (marginal, like income tax). */
export interface InterestRateBandDto {
  /** Upper limit of the slice; null = no limit (last band only). */
  upTo: number | null;
  /** NIR in percent. Drives daily accrual. */
  rate: number;
  /** AER in percent. Reference only. */
  aer: number | null;
}
