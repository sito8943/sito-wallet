import { describe, expect, it } from "vitest";

import type { TransactionCategoryDto } from "lib";
import { TransactionType } from "lib";

import {
  entriesByGroup,
  groupCategoriesForList,
  sectionsByType,
  toCategoryBlocks,
} from "./listGrouping";

const category = (
  overrides: Partial<TransactionCategoryDto>,
): TransactionCategoryDto =>
  ({
    id: 1,
    name: "A",
    type: TransactionType.Out,
    code: null,
    parentId: null,
    ...overrides,
  }) as TransactionCategoryDto;

describe("groupCategoriesForList", () => {
  it("nests leaves under their group, ordered by code then name", () => {
    const sections = groupCategoriesForList([
      category({ id: 3, name: "Zeta", parentId: 1 }),
      category({ id: 2, name: "Beta", parentId: 1, code: "A" }),
      category({ id: 1, name: "Casa" }),
    ]);
    expect(sections).toHaveLength(1);
    const [entry] = sections[0].entries;
    expect(entry.category.id).toBe(1);
    expect(entry.leaves.map((leaf) => leaf.id)).toEqual([2, 3]);
  });

  it("splits by type, Out first, and orders top level by code then name", () => {
    const sections = groupCategoriesForList([
      category({ id: 1, name: "Sueldo", type: TransactionType.In }),
      category({ id: 2, name: "Zeta" }),
      category({ id: 3, name: "Alfa" }),
      category({ id: 4, name: "Sin", code: "B" }),
    ]);
    expect(sections.map((section) => section.type)).toEqual([
      TransactionType.Out,
      TransactionType.In,
    ]);
    expect(sections[0].entries.map((entry) => entry.category.id)).toEqual([
      4, 3, 2,
    ]);
  });

  it("keeps a leaf whose group is not in the list as top level", () => {
    const sections = groupCategoriesForList([
      category({ id: 5, parentId: 99 }),
    ]);
    expect(sections[0].entries[0].category.id).toBe(5);
    expect(sections[0].entries[0].leaves).toEqual([]);
  });
});

describe("toCategoryBlocks", () => {
  it("shares a grid between consecutive categories without leaves", () => {
    const blocks = toCategoryBlocks([
      { category: category({ id: 1 }), leaves: [] },
      { category: category({ id: 2 }), leaves: [] },
      { category: category({ id: 3 }), leaves: [category({ id: 4 })] },
      { category: category({ id: 5 }), leaves: [] },
    ]);
    expect(blocks.map((block) => block.kind)).toEqual([
      "flat",
      "group",
      "flat",
    ]);
    expect(blocks[0].kind === "flat" && blocks[0].items).toHaveLength(2);
  });
});

describe("list views", () => {
  const items = [
    category({ id: 1, name: "Food" }),
    category({ id: 2, name: "Lunch", parentId: 1 }),
    category({ id: 3, name: "Salary", type: TransactionType.In }),
    category({ id: 4, name: "Bonus", type: TransactionType.In, parentId: 3 }),
  ];

  it("by type: flat sections, Out then In, groups and leaves mixed", () => {
    const sections = sectionsByType(items);
    expect(sections.map((section) => section.type)).toEqual([
      TransactionType.Out,
      TransactionType.In,
    ]);
    expect(sections[0].items.map((item) => item.name)).toEqual([
      "Food",
      "Lunch",
    ]);
    expect(sections[1].items.map((item) => item.name)).toEqual([
      "Bonus",
      "Salary",
    ]);
  });

  it("by group: one list of groups with leaves, no type sections", () => {
    const entries = entriesByGroup(items);
    expect(entries.map((entry) => entry.category.name)).toEqual([
      "Food",
      "Salary",
    ]);
    expect(entries[1].leaves.map((leaf) => leaf.name)).toEqual(["Bonus"]);
  });
});
