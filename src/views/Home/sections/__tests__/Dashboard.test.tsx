import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mockApplyDefault = vi.fn();
let mockQuery: {
  data?: { items: unknown[] };
  isLoading: boolean;
  error: unknown;
};
let mockIsEmptyArg: boolean | undefined;

vi.mock("react-i18next", () => ({
  useTranslation: () => ({ t: (k: string) => k }),
}));

vi.mock("@sito/dashboard-app", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@sito/dashboard-app")>()),
  useDeleteDialog: () => ({ onClick: vi.fn() }),
  ConfirmationDialog: () => null,
  Empty: ({ message }: { message: string }) => <p>{message}</p>,
  Button: (props: React.ButtonHTMLAttributes<HTMLButtonElement>) => (
    <button {...props} />
  ),
  classNames: (...c: Array<string | false | null | undefined>) =>
    c.filter(Boolean).join(" "),
}));

vi.mock("components", () => ({
  BottomNavAction: () => null,
  QueryError: () => <div>error</div>,
}));

vi.mock("../../components/Cards", () => ({
  AddCard: () => null,
  TransactionTypeResume: () => null,
  CurrentBalanceCard: () => null,
  SubscriptionForecastCard: () => null,
  BalanceHistoryCard: () => null,
  LastTransactionsCard: () => null,
  CategoryAverageCard: () => null,
  SavingsProjectionCard: () => null,
  CardRewardsCard: () => null,
  GoalsCard: () => null,
  MonthSummaryCard: () => null,
}));
vi.mock("../../components", () => ({ AddDashboardCardDialog: () => null }));

vi.mock("hooks", () => ({
  DashboardsQueryKeys: { all: () => ({ queryKey: ["dashboards"] }) },
  useDashboardsList: () => mockQuery,
  useTransactionTypeResumeBatch: () => ({ data: undefined, isLoading: false }),
}));

vi.mock("../../hooks", () => ({
  useAddDashboardCard: () => ({ setValue: vi.fn(), openDialog: vi.fn() }),
  useDefaultDashboard: ({ isEmpty }: { isEmpty: boolean }) => {
    mockIsEmptyArg = isEmpty;
    return { applyDefault: mockApplyDefault, isApplying: false };
  },
}));

vi.mock("providers", () => ({
  useFeatureFlags: () => ({ isFeatureEnabled: () => true }),
  useManager: () => ({ Dashboard: { delete: vi.fn() } }),
}));

vi.mock("../useDashboardReorder", () => ({
  useDashboardReorder: () => ({
    items: [],
    isDragging: false,
    isReordering: false,
    getHandleProps: () => ({}),
    getItemProps: () => ({}),
  }),
}));

import { Dashboard } from "../Dashboard";

describe("Dashboard empty state", () => {
  beforeEach(() => {
    mockApplyDefault.mockReset();
    mockIsEmptyArg = undefined;
  });

  it("shows the button that applies the default layout with force", () => {
    mockQuery = { data: { items: [] }, isLoading: false, error: null };
    render(<Dashboard />);

    expect(mockIsEmptyArg).toBe(true);
    fireEvent.click(
      screen.getByRole("button", {
        name: "_pages:home.dashboard.empty.useDefault",
      }),
    );
    expect(mockApplyDefault).toHaveBeenCalledTimes(1);
  });

  it("hides it while loading or when there are cards", () => {
    mockQuery = { data: undefined, isLoading: true, error: null };
    const { unmount } = render(<Dashboard />);
    expect(mockIsEmptyArg).toBe(false);
    expect(screen.queryByRole("button")).toBeNull();
    unmount();

    mockQuery = { data: { items: [{ id: 1 }] }, isLoading: false, error: null };
    render(<Dashboard />);
    expect(mockIsEmptyArg).toBe(false);
  });
});
