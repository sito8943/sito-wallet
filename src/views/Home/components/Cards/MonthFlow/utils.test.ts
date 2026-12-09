import { describe, expect, it } from "vitest";

import {
  formToDto,
  getActiveFiltersCount,
  isEmptyFlow,
  monthKeyOf,
  parseFormConfig,
} from "./utils";

const flow = (month: number, income = 0, allocations = 0, expenses = 0) => ({
  year: 2026,
  month,
  income,
  allocations,
  expenses,
  profit: income - allocations - expenses,
});

describe("MonthFlow utils", () => {
  it("pads the month key", () => {
    expect(monthKeyOf({ year: 2026, month: 3 })).toBe("2026-03");
  });

  it("is empty only when no month moved money", () => {
    expect(isEmptyFlow([])).toBe(true);
    expect(isEmptyFlow([flow(1), flow(2, 0, 0, 0.001)])).toBe(true);
    expect(isEmptyFlow([flow(1), flow(2, 0, 0, 5)])).toBe(false);
  });

  it("parses the config with defaults and known windows only", () => {
    expect(parseFormConfig(null)).toMatchObject({
      month: "CURRENT",
      showMonthPicker: true,
      months: 6,
    });
    expect(
      parseFormConfig(
        '{"month":"PREVIOUS","showMonthPicker":false,"months":12}',
      ),
    ).toMatchObject({ month: "PREVIOUS", showMonthPicker: false, months: 12 });
    expect(parseFormConfig('{"months":7}').months).toBe(6);
    expect(parseFormConfig('{"months":"3"}').months).toBe(3);
  });

  it("writes the config back", () => {
    const dto = formToDto({
      id: 4,
      userId: 9,
      month: "PREVIOUS",
      showMonthPicker: false,
      months: 3,
    });
    expect(JSON.parse(dto.config ?? "")).toEqual({
      month: "PREVIOUS",
      showMonthPicker: false,
      months: 3,
    });
  });

  it("counts the month and window as active filters", () => {
    const base = parseFormConfig(null);
    expect(getActiveFiltersCount(base)).toBe(0);
    expect(
      getActiveFiltersCount({ ...base, month: "PREVIOUS", months: 12 }),
    ).toBe(2);
  });
});
