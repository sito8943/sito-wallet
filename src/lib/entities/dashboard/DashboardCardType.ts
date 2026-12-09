export enum DashboardCardType {
  TypeResume = 0,
  WeeklySpent = 1,
  CurrentBalance = 2,
  SubscriptionForecast = 3,
  BalanceHistory = 4,
  LastTransactions = 5,
  CategoryAverage = 6,
  SavingsProjection = 7,
  CardRewards = 8,
  Goals = 9,
  MonthSummary = 10,
  /** Backend INCOME_TARGETS: plan percents against the real ones. */
  PlanVsActual = 11,
  /** Backend MONTH_FLOW: money in and out of the last months. */
  MonthFlow = 12,
  /** Backend CATEGORY_SHARES: the month's expenses per category. */
  CategoryShares = 13,
}
