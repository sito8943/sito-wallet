export const IncomeTargetsQueryKeys = {
  all: () => ({
    queryKey: ["incomeTargets"],
  }),
  year: (year: number) => ({
    queryKey: [...IncomeTargetsQueryKeys.all().queryKey, "year", year],
  }),
};
