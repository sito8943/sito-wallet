import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";

const mockUseWeekly = vi.fn();
vi.mock("../../../../../../hooks/queries/useWeekly", () => ({
  useWeekly: (filters: unknown) => mockUseWeekly(filters),
}));

vi.mock("components", () => ({
  Money: ({ amount }: { amount: number }) => <span>{`money:${amount}`}</span>,
  QueryError: ({ onRetry }: { onRetry?: () => void }) => (
    <button type="button" onClick={onRetry}>
      query-error
    </button>
  ),
}));

vi.mock("../../DashboardCard", () => ({
  DashboardCard: ({
    children,
  }: {
    children: (args: { formConfig: unknown }) => ReactNode;
  }) => <div>{children({ formConfig: {} })}</div>,
}));

import { WeeklySpentCard } from "../WeeklySpentCard";

const renderCard = () =>
  render(
    <WeeklySpentCard
      id={1}
      title=""
      config=""
      user={{ id: 1 } as never}
      onDelete={vi.fn()}
    />,
  );

describe("WeeklySpentCard states", () => {
  beforeEach(() => mockUseWeekly.mockReset());

  it("shows the error with a retry, never a zero amount, when the load fails", () => {
    const refetch = vi.fn();
    mockUseWeekly.mockReturnValue({
      data: undefined,
      isLoading: false,
      error: { status: 500, message: "boom" },
      refetch,
    });

    renderCard();

    expect(screen.queryByText("money:0")).toBeNull();
    fireEvent.click(screen.getByText("query-error"));
    expect(refetch).toHaveBeenCalledTimes(1);
  });

  it("shows the amount once the data arrives", () => {
    mockUseWeekly.mockReturnValue({
      data: { currentWeek: 42, account: null },
      isLoading: false,
      error: null,
      refetch: vi.fn(),
    });

    renderCard();

    expect(screen.getByText("money:42")).toBeInTheDocument();
    expect(screen.queryByText("query-error")).toBeNull();
  });
});
