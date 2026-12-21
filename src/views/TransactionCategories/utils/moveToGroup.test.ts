import { describe, expect, it } from "vitest";

import type { CommonTransactionCategoryDto, TransactionCategoryDto } from "lib";
import { TransactionType } from "lib";

import {
  buildMovePayload,
  buildNewGroupDto,
  hasMixedTypes,
  planMove,
  targetGroupsFor,
} from "./moveToGroup";

const category = (
  overrides: Partial<TransactionCategoryDto>,
): TransactionCategoryDto =>
  ({
    id: 1,
    name: "Comida",
    description: "d",
    color: "#112233",
    auto: false,
    type: TransactionType.Out,
    code: null,
    parentId: null,
    kind: null,
    budgetPercent: null,
    user: { id: 9 },
    ...overrides,
  }) as TransactionCategoryDto;

const common = (
  overrides: Partial<CommonTransactionCategoryDto>,
): CommonTransactionCategoryDto =>
  ({
    id: 1,
    name: "x",
    type: TransactionType.Out,
    parentId: null,
    ...overrides,
  }) as CommonTransactionCategoryDto;

describe("hasMixedTypes", () => {
  it("detects In and Out together", () => {
    expect(
      hasMixedTypes([
        category({ type: TransactionType.In }),
        category({ type: TransactionType.Out }),
      ]),
    ).toBe(true);
    expect(hasMixedTypes([category({}), category({ id: 2 })])).toBe(false);
  });
});

describe("planMove", () => {
  const all = [
    common({ id: 10 }),
    common({ id: 1 }),
    common({ id: 2, parentId: 10 }),
    common({ id: 3 }),
    common({ id: 4, parentId: 3 }),
  ];

  it("skips groups with leaves and items already in the target", () => {
    const selected = [
      category({ id: 1 }),
      category({ id: 2, parentId: 10 }),
      category({ id: 3 }),
    ];
    const plan = planMove(selected, all, 10);
    expect(plan.movable.map((item) => item.id)).toEqual([1]);
    expect(plan.skippedAlready).toBe(1);
    expect(plan.skippedWithLeaves).toBe(1);
  });

  it("skips the target itself", () => {
    const plan = planMove([category({ id: 10 })], all, 10);
    expect(plan.movable).toEqual([]);
    expect(plan.skippedAlready).toBe(1);
  });

  it("moves everything valid into a group still to be created", () => {
    const plan = planMove(
      [category({ id: 1 }), category({ id: 2 })],
      all,
      null,
    );
    expect(plan.movable).toHaveLength(2);
  });
});

describe("targetGroupsFor", () => {
  it("offers top-level groups of the same type except the selected", () => {
    const all = [
      common({ id: 1 }),
      common({ id: 2 }),
      common({ id: 3, type: TransactionType.In }),
      common({ id: 4, parentId: 1 }),
    ];
    const groups = targetGroupsFor([category({ id: 1 })], all);
    expect(groups.map((group) => group.id)).toEqual([2]);
  });
});

describe("buildMovePayload", () => {
  it("keeps every field and only changes parentId", () => {
    const [dto] = buildMovePayload(
      [
        category({
          id: 5,
          code: "A",
          description: "algo",
          color: "#abcdef",
        }),
      ],
      10,
    );
    expect(dto).toEqual({
      id: 5,
      name: "Comida",
      description: "algo",
      color: "#abcdef",
      type: TransactionType.Out,
      userId: 9,
      code: "A",
      parentId: 10,
      kind: null,
      budgetPercent: null,
    });
  });

  it("drops kind and target, which only a group carries", () => {
    const [dto] = buildMovePayload(
      [category({ id: 5, kind: 1, budgetPercent: 20 })],
      10,
    );
    expect(dto.kind).toBeNull();
    expect(dto.budgetPercent).toBeNull();
  });
});

describe("buildNewGroupDto", () => {
  it("is a plain top-level group of the given type", () => {
    expect(buildNewGroupDto("Casa", TransactionType.In, 3)).toMatchObject({
      name: "Casa",
      type: TransactionType.In,
      userId: 3,
      parentId: null,
      kind: null,
    });
  });
});
