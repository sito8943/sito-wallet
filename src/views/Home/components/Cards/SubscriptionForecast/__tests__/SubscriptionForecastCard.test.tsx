import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";

vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key: string) => key,
    i18n: { language: "en" },
  }),
}));

vi.mock("react-router-dom", () => ({ useNavigate: () => vi.fn() }));

vi.mock("@tanstack/react-query", async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  useQuery: () => ({ data: undefined, isLoading: false, error: null }),
}));

vi.mock("hooks", () => ({
  useSubscriptionsRenewalsForecast: () => ({
    data: { from: "", to: "", count: 0, totals: [], renewals: [] },
    isLoading: false,
  }),
  SubscriptionsQueryKeys: { all: () => ({ queryKey: ["subscriptions"] }) },
}));

vi.mock("hooks/queries/useCurrenciesCommon", () => ({
  useCurrenciesCommon: () => ({ data: [] }),
}));

vi.mock("providers", () => ({
  useManager: () => ({ Subscriptions: {} }),
}));

vi.mock("components", () => ({ Money: () => null }));

vi.mock("views/Subscriptions/hooks", () => ({
  useAddSubscriptionBillingLogDialog: () => ({}),
}));

vi.mock("views/Subscriptions/components", async () => ({
  AddSubscriptionBillingLogDialog: () => null,
  SubscriptionSpendDialog: ({
    open,
    period,
  }: {
    open: boolean;
    period: string;
  }) => (open ? <div>spend-dialog:{period}</div> : null),
  useSubscriptionSpendDialog: (
    await import("views/Subscriptions/components/SubscriptionSpendDialog/useSubscriptionSpendDialog")
  ).useSubscriptionSpendDialog,
}));

vi.mock("../ConfigFormDialog", () => ({ ConfigFormDialog: () => null }));
vi.mock("../RenewalsDialog", () => ({ RenewalsDialog: () => null }));
vi.mock("../SelectSubscriptionDialog", () => ({
  SelectSubscriptionDialog: () => null,
}));

vi.mock("../../DashboardCard", () => ({
  DashboardCard: ({
    headerActions,
    children,
  }: {
    headerActions: React.ReactNode;
    children: (args: unknown) => React.ReactNode;
  }) => (
    <div>
      {headerActions}
      {children({})}
    </div>
  ),
}));

const { SubscriptionForecastCard } =
  await import("../SubscriptionForecastCard");

describe("SubscriptionForecastCard spending action", () => {
  it("opens the spending dialog preselecting the card range", () => {
    render(
      <SubscriptionForecastCard
        {...({
          id: 1,
          title: "Forecast",
          config: JSON.stringify({ range: "NEXT_YEAR" }),
          user: { id: 1 },
        } as never)}
      />,
    );

    expect(screen.queryByText(/spend-dialog/)).toBeNull();

    fireEvent.click(
      screen.getByRole("button", {
        name: "_pages:subscriptions.spend.action",
      }),
    );

    expect(screen.getByText("spend-dialog:NEXT_YEAR")).toBeTruthy();
  });
});
