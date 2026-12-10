import { describe, expect, it } from "vitest";

import type { CommonTransactionCategoryDto, TransactionCategoryDto } from "lib";
import { TransactionType } from "lib";

import type { TransactionCategoryFormType } from "../types";
import {
  dtoToForm,
  emptyTransactionCategory,
  formToDto,
  groupsFor,
  hasLeaves,
  isCodeConflictMessage,
  parsePercent,
} from "./index";

const form = (
  overrides: Partial<TransactionCategoryFormType>,
): TransactionCategoryFormType => ({
  ...emptyTransactionCategory,
  id: 7,
  name: "Comida",
  userId: 1,
  ...overrides,
});

const common = (
  overrides: Partial<CommonTransactionCategoryDto>,
): CommonTransactionCategoryDto =>
  ({
    id: 1,
    name: "x",
    color: null,
    auto: false,
    type: TransactionType.Out,
    parentId: null,
    code: null,
    ...overrides,
  }) as CommonTransactionCategoryDto;

describe("formToDto grouping", () => {
  it("always sends the four grouping fields so an edit never clears them by omission", () => {
    const dto = formToDto(form({}));
    expect(dto).toMatchObject({
      code: null,
      parentId: null,
      kind: null,
      budgetPercent: null,
    });
    expect(Object.keys(dto)).toEqual(
      expect.arrayContaining(["code", "parentId", "kind", "budgetPercent"]),
    );
  });

  it("keeps kind and target on an Out group", () => {
    const dto = formToDto(
      form({
        type: TransactionType.Out,
        code: " Ñ ",
        isAllocation: true,
        budgetPercent: "12,5",
      }),
    );
    expect(dto).toMatchObject({
      code: "Ñ",
      parentId: null,
      kind: 1,
      budgetPercent: 12.5,
    });
  });

  it("drops kind on an In group but keeps its target", () => {
    const dto = formToDto(
      form({
        type: TransactionType.In,
        isAllocation: true,
        budgetPercent: "40",
      }),
    );
    expect(dto.kind).toBeNull();
    expect(dto.budgetPercent).toBe(40);
  });

  it("drops kind and target on a category inside a group", () => {
    const dto = formToDto(
      form({
        type: TransactionType.Out,
        parentId: 3,
        isAllocation: true,
        budgetPercent: "10",
      }),
    );
    expect(dto).toMatchObject({ parentId: 3, kind: null, budgetPercent: null });
  });
});

describe("dtoToForm grouping", () => {
  it("maps kind 1 to the allocation switch and the target to text", () => {
    const values = dtoToForm({
      id: 2,
      name: "Diezmo",
      description: "",
      color: "#112233",
      auto: false,
      type: TransactionType.Out,
      user: { id: 9 },
      code: "D",
      parentId: null,
      kind: 1,
      budgetPercent: 10,
    } as TransactionCategoryDto);
    expect(values).toMatchObject({
      code: "D",
      parentId: null,
      isAllocation: true,
      budgetPercent: "10",
      userId: 9,
    });
  });

  it("fills empty values when the category has no grouping", () => {
    const values = dtoToForm({
      id: 2,
      name: "x",
      description: "",
      color: null,
      auto: false,
      type: TransactionType.In,
      user: null,
    } as TransactionCategoryDto);
    expect(values).toMatchObject({
      code: "",
      parentId: null,
      isAllocation: false,
      budgetPercent: "",
    });
  });
});

describe("groupsFor", () => {
  const categories = [
    common({ id: 1, name: "Ofrendas", code: "Ñ" }),
    common({ id: 2, name: "Otros", code: "O" }),
    common({ id: 3, name: "Nada", code: "N" }),
    common({ id: 4, name: "Sin código" }),
    common({ id: 5, name: "Hoja", code: "A", parentId: 2 }),
    common({ id: 6, name: "Ingreso", code: "I", type: TransactionType.In }),
  ];

  it("lists top-level groups of the same type, Ñ between N and O, no code last", () => {
    expect(
      groupsFor(categories, TransactionType.Out).map(({ id }) => id),
    ).toEqual([3, 1, 2, 4]);
  });

  it("never offers the category itself", () => {
    expect(
      groupsFor(categories, TransactionType.Out, 2).map(({ id }) => id),
    ).toEqual([3, 1, 4]);
  });
});

describe("hasLeaves", () => {
  it("is true only for a group with categories inside", () => {
    const categories = [common({ id: 5, parentId: 2 })];
    expect(hasLeaves(categories, 2)).toBe(true);
    expect(hasLeaves(categories, 5)).toBe(false);
    expect(hasLeaves(categories, undefined)).toBe(false);
  });
});

describe("parsePercent / isCodeConflictMessage", () => {
  it("parses comma or dot and treats empty as no target", () => {
    expect(parsePercent("7,5")).toBe(7.5);
    expect(parsePercent("")).toBeNull();
    expect(parsePercent("abc")).toBeNull();
  });

  it("recognises the backend repeated-code message", () => {
    expect(
      isCodeConflictMessage(
        "Code 'A' is already used by another category of the same type",
      ),
    ).toBe(true);
    expect(isCodeConflictMessage("data.conflict")).toBe(false);
  });
});
