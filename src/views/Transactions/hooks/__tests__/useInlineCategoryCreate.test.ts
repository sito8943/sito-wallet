import { renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { TransactionType, type CommonTransactionCategoryDto } from "lib";

import { useInlineCategoryCreate } from "../useInlineCategoryCreate";

const openDialog = vi.fn();
let onCreated: ((category: CommonTransactionCategoryDto) => void) | undefined;

vi.mock("../../../TransactionCategories/hooks", () => ({
  useAddTransactionCategoryDialog: (options: {
    onCreated?: (category: CommonTransactionCategoryDto) => void;
  }) => {
    onCreated = options.onCreated;
    return { openDialog };
  },
}));

const food = {
  id: 1,
  name: "Food",
  type: TransactionType.Out,
} as CommonTransactionCategoryDto;

describe("useInlineCategoryCreate", () => {
  beforeEach(() => {
    openDialog.mockReset();
    onCreated = undefined;
  });

  it("opens the add dialog with the typed name, as expense by default", () => {
    const { result } = renderHook(() =>
      useInlineCategoryCreate({ getValues: vi.fn(() => []) as never }),
    );

    result.current.onCreate("  Gym  ");

    expect(openDialog).toHaveBeenCalledWith({
      values: expect.objectContaining({
        name: "Gym",
        type: TransactionType.Out,
      }),
    });
  });

  it("uses the type of the categories already picked", () => {
    const salary = { ...food, id: 2, type: TransactionType.In };
    const { result } = renderHook(() =>
      useInlineCategoryCreate({ getValues: vi.fn(() => [salary]) as never }),
    );

    result.current.onCreate("Bonus");

    expect(openDialog).toHaveBeenCalledWith({
      values: expect.objectContaining({ type: TransactionType.In }),
    });
  });

  it("adds the saved category to the selection", () => {
    const setValue = vi.fn();
    renderHook(() =>
      useInlineCategoryCreate({
        getValues: vi.fn(() => [food]) as never,
        setValue: setValue as never,
      }),
    );

    const gym = { ...food, id: 3, name: "Gym" };
    onCreated?.(gym);

    expect(setValue).toHaveBeenCalledWith(
      "categories",
      [food, gym],
      expect.objectContaining({ shouldDirty: true }),
    );
  });
});
