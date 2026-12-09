import { describe, expect, it } from "vitest";

import { DashboardCardType } from "lib";
import { formToAddDto } from "..";

const base = { position: 2, userId: 1, title: "", config: "" };

describe("formToAddDto", () => {
  it("starts a month summary card as a categories card", () => {
    const dto = formToAddDto({
      ...base,
      id: 0,
      type: DashboardCardType.MonthSummary,
    });
    expect(JSON.parse(dto.config)).toEqual({ view: "CATEGORIES" });
  });

  it("accepts the raw select string for the type", () => {
    const dto = formToAddDto({
      ...base,
      id: 0,
      type: String(DashboardCardType.MonthSummary) as never,
    });
    expect(JSON.parse(dto.config)).toEqual({ view: "CATEGORIES" });
  });

  it("keeps an empty config for other cards and a given config", () => {
    expect(
      formToAddDto({ ...base, id: 0, type: DashboardCardType.Goals }).config,
    ).toBe("");
    expect(
      formToAddDto({
        ...base,
        id: 0,
        type: DashboardCardType.MonthSummary,
        config: '{"a":1}',
      }).config,
    ).toBe('{"a":1}');
  });
});
