import { describe, expect, it } from "vitest";

import type { CommonTransactionCategoryDto } from "./CommonTransactionCategoryDto";
import { filterAllocationCategories } from "./utils";

const cat = (
  id: number,
  extra: Partial<CommonTransactionCategoryDto>,
): CommonTransactionCategoryDto =>
  ({ id, name: `c${id}`, type: 0, ...extra }) as CommonTransactionCategoryDto;

describe("filterAllocationCategories", () => {
  it("keeps OUT allocation groups and their children only", () => {
    const list = [
      cat(1, { kind: 1 }),
      cat(2, { parentId: 1 }),
      cat(3, { kind: 0 }),
      cat(4, { parentId: 3 }),
      cat(5, { kind: 1, type: 1 }),
    ];

    expect(filterAllocationCategories(list).map((c) => c.id)).toEqual([1, 2]);
  });
});
