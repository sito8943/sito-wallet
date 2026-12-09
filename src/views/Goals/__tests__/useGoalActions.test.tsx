import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("react-i18next", () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

import { useGoalActions } from "../hooks/useGoalActions";
import { GoalAction } from "../types";
import { buildGoal } from "./fixtures";

describe("useGoalActions", () => {
  it("passes the whole goal to onEdit so the dialog can be seeded", () => {
    const onEdit = vi.fn();
    const goal = buildGoal({ id: 3 });
    const { result } = renderHook(() =>
      useGoalActions({
        onEdit,
        onComplete: vi.fn(),
        onCancel: vi.fn(),
        onReopen: vi.fn(),
      }),
    );

    const edit = result
      .current(goal)
      .find((a) => a.id === String(GoalAction.Edit));
    edit?.onClick?.(goal);

    expect(onEdit).toHaveBeenCalledWith(goal);
  });
});
