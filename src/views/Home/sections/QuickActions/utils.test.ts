import { describe, expect, it } from "vitest";

// lib
import type { CommonTransactionCategoryDto } from "lib";
import { TransactionType, TransactionTypeResumeTime } from "lib";

// local
import { getDefaultPredictionConfig, resolvePredictionConfig } from "./utils";

const category = (
  overrides: Partial<CommonTransactionCategoryDto>,
): CommonTransactionCategoryDto =>
  ({
    name: "c",
    type: TransactionType.Out,
    ...overrides,
  }) as CommonTransactionCategoryDto;

const categories = [
  category({ id: 1, kind: 0 }), // expense group
  category({ id: 2, parentId: 1 }),
  category({ id: 5, kind: 1 }), // allocation group
  category({ id: 4, parentId: 5 }),
  category({ id: 3, parentId: 5 }),
  category({ id: 6, type: TransactionType.In }),
];

describe("getDefaultPredictionConfig", () => {
  it("predicts this month's expenses without allocations, against income", () => {
    const config = getDefaultPredictionConfig(categories);

    expect(config.type).toBe(TransactionType.Out);
    expect(config.time).toBe(TransactionTypeResumeTime.CurrentMonth);
    expect(config.showOppositeType).toBe(true);
    expect(config.compare).toBe(true);
    expect(config.excludedCategoryIds).toEqual([3, 4, 5]);
  });
});

describe("resolvePredictionConfig", () => {
  it("uses the saved filters even before the categories load", () => {
    const stored = JSON.stringify({
      type: TransactionType.Out,
      time: TransactionTypeResumeTime.CurrentMonth,
      excludedCategoryIds: [9],
    });

    expect(
      resolvePredictionConfig(stored, undefined)?.excludedCategoryIds,
    ).toEqual([9]);
  });

  it("waits for the categories when nothing is saved", () => {
    expect(resolvePredictionConfig(null, undefined)).toBeNull();
    expect(
      resolvePredictionConfig(null, categories)?.excludedCategoryIds,
    ).toEqual([3, 4, 5]);
  });
});
