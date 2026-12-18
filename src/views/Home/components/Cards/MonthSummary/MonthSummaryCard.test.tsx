import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";

import type { MonthSummaryDto } from "lib";
import { MonthSummaryPeriod } from "lib";

// ─── Module mocks ──────────────────────────────────────────────────────────

vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key: string) => key,
    i18n: { language: "en" },
  }),
}));

vi.mock("@sito/dashboard-app", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@sito/dashboard-app")>()),
  FormDialog: () => null,
}));

vi.mock("@sito/dashboard", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@sito/dashboard-app")>()),
  Chip: () => null,
  CheckInput: () => null,
}));

const mockUseMonthSummary = vi.fn();
vi.mock("hooks", () => ({
  useMonthSummary: (filters: unknown) => mockUseMonthSummary(filters),
  useTransactionCategoriesCommon: () => ({ data: [] }),
}));

vi.mock("components", () => ({
  Money: ({
    amount,
    currency,
  }: {
    amount: number;
    currency?: { symbol: string } | null;
  }) => <span>{`${amount}${currency?.symbol ?? ""}`}</span>,
  QueryError: () => <p>query-error</p>,
}));

vi.mock("../DashboardCard", () => ({
  DashboardCard: ({
    children,
    parseFormConfig,
    config,
    defaultTitle,
  }: {
    defaultTitle?: string;
    children: (args: { formConfig: unknown }) => ReactNode;
    parseFormConfig: (config?: string | null) => unknown;
    config?: string | null;
  }) => (
    <div>
      <h3>{defaultTitle}</h3>
      {children({ formConfig: parseFormConfig(config) })}
    </div>
  ),
}));

import { MonthSummaryCard } from "./MonthSummaryCard";

// ─── Fixtures ──────────────────────────────────────────────────────────────

const eur = { id: 1, name: "Euro", symbol: "€" };
const usd = { id: 2, name: "Dollar", symbol: "$" };

const data: MonthSummaryDto = {
  year: 2026,
  month: 12,
  period: MonthSummaryPeriod.Month,
  from: "2026-12-01",
  to: "2026-12-31",
  baseCurrency: eur,
  missingRateCurrencyIds: [],
  income: {
    total: 1000,
    groups: [
      {
        id: 1,
        code: "SALARY",
        name: "Salary",
        color: null,
        budgetPercent: null,
        total: 1000,
        actualPercent: null,
        categories: [
          {
            id: 10,
            code: null,
            name: "Main job",
            color: null,
            total: 1000,
            actualPercent: 100,
          },
        ],
      },
    ],
  },
  allocations: { total: 0, groups: [] },
  expenses: {
    total: 400,
    groups: [
      {
        id: null,
        code: null,
        name: null,
        color: null,
        budgetPercent: 30,
        total: 400,
        actualPercent: 40,
        categories: [],
      },
    ],
  },
  available: 600,
  profit: 600,
  accounts: [
    {
      accountId: 1,
      name: "Cash USD",
      currency: usd,
      opening: 0,
      incoming: 0,
      outgoing: 0,
      closing: 90,
      closingInOwnCurrency: 100,
    },
  ],
  weeklyExpenses: [0, 200, 100, 100],
};

const baseProps = {
  id: 1,
  title: "Summary",
  config: null,
  user: null,
  onDelete: vi.fn(),
};

const renderCard = (config: string | null = null) =>
  render(
    <MonthSummaryCard
      {...(baseProps as unknown as Parameters<typeof MonthSummaryCard>[0])}
      config={config}
    />,
  );

describe("MonthSummaryCard", () => {
  beforeEach(() => {
    mockUseMonthSummary.mockReset();
    mockUseMonthSummary.mockReturnValue({
      data,
      isLoading: false,
      error: null,
    });
  });

  it("renders sections, over-budget groups and base-currency accounts", () => {
    renderCard();

    expect(
      screen.getByText("_pages:home.dashboard.monthSummary.sections.income"),
    ).toBeTruthy();
    expect(
      screen.getByText("_pages:home.dashboard.monthSummary.uncategorized"),
    ).toBeTruthy();
    expect(screen.getByText("40% / 30%").className).toContain(
      "month-summary-budget--over",
    );
    expect(screen.getByText("90€")).toBeTruthy();
    expect(screen.queryByText("100$")).toBeNull();
  });

  it("shows accounts in their own currency when configured", () => {
    renderCard('{"accountsInOwnCurrency":true}');

    expect(screen.getByText("100$")).toBeTruthy();
  });

  it("expands a group to its categories", () => {
    renderCard();

    expect(screen.queryByText("Main job")).toBeNull();
    fireEvent.click(screen.getByText("Salary"));
    expect(screen.getByText("Main job")).toBeTruthy();
  });

  it("shows the in-card picker by default", () => {
    renderCard();

    expect(screen.getByRole("group")).toBeTruthy();
  });

  it("hides the month navigator and the period picker when turned off", () => {
    renderCard('{"showPeriodPicker":false}');

    expect(
      screen.queryByText("_pages:home.dashboard.monthSummary.periods.W2"),
    ).toBeNull();
    expect(screen.queryByRole("group")).toBeNull();
  });

  it("shows the in-card picker only when showPeriodPicker is on", () => {
    renderCard('{"showPeriodPicker":true,"period":"W2","month":"PREVIOUS"}');

    expect(
      screen.getByLabelText("_pages:home.dashboard.monthSummary.previousMonth"),
    ).toBeTruthy();
    expect(
      screen
        .getByText("_pages:home.dashboard.monthSummary.periods.W2")
        .getAttribute("aria-pressed"),
    ).toBe("true");
    const initial = mockUseMonthSummary.mock.calls.at(-1)?.[0];
    expect(initial).toEqual(expect.objectContaining({ period: "W2" }));
  });

  it("navigating the picker changes the request params", () => {
    renderCard('{"showPeriodPicker":true,"month":"PREVIOUS"}');
    const before = mockUseMonthSummary.mock.calls.at(-1)?.[0];

    fireEvent.click(
      screen.getByLabelText("_pages:home.dashboard.monthSummary.previousMonth"),
    );
    const afterPrev = mockUseMonthSummary.mock.calls.at(-1)?.[0];
    expect(afterPrev).not.toEqual(before);

    fireEvent.click(
      screen.getByText("_pages:home.dashboard.monthSummary.periods.W3"),
    );
    expect(mockUseMonthSummary).toHaveBeenLastCalledWith(
      expect.objectContaining({ period: "W3" }),
    );
  });

  it("requests the configured period and shows weekly bars for a week", () => {
    renderCard('{"period":"W2"}');

    expect(mockUseMonthSummary).toHaveBeenLastCalledWith(
      expect.objectContaining({ period: "W2" }),
    );
    expect(
      screen.getByText("_pages:home.dashboard.monthSummary.weeklyTitle"),
    ).toBeTruthy();
  });

  it("requests the previous month (year wraps in January)", () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    try {
      vi.setSystemTime(new Date(2026, 0, 15));
      renderCard('{"period":"YTD","month":"PREVIOUS"}');
      expect(mockUseMonthSummary).toHaveBeenLastCalledWith({
        year: 2025,
        month: 12,
        period: "YTD",
      });
    } finally {
      vi.useRealTimers();
    }
  });

  it("defaults to the current month and period MONTH", () => {
    renderCard();
    const now = new Date();
    expect(mockUseMonthSummary).toHaveBeenLastCalledWith({
      year: now.getFullYear(),
      month: now.getMonth() + 1,
      period: "MONTH",
    });
  });

  it("warns about currencies without exchange rate", () => {
    mockUseMonthSummary.mockReturnValue({
      data: { ...data, missingRateCurrencyIds: [2] },
      isLoading: false,
      error: null,
    });
    renderCard();

    expect(
      screen.getByText("_pages:home.dashboard.monthSummary.missingRates"),
    ).toBeTruthy();
  });

  it("shows the empty state when every total is zero", () => {
    mockUseMonthSummary.mockReturnValue({
      data: {
        ...data,
        income: { total: 0, groups: [] },
        expenses: { total: 0, groups: [] },
      },
      isLoading: false,
      error: null,
    });
    renderCard();

    expect(
      screen.getByText("_pages:home.dashboard.monthSummary.empty"),
    ).toBeTruthy();
  });

  it("shows the query error", () => {
    mockUseMonthSummary.mockReturnValue({
      data: undefined,
      isLoading: false,
      error: new Error("boom"),
    });
    renderCard();

    expect(screen.getByText("query-error")).toBeTruthy();
  });

  it("CATEGORIES view draws all sections as one list with a default title and one total", () => {
    renderCard('{"view":"CATEGORIES","section":"INCOME"}');

    expect(
      screen.getByText(
        "_pages:home.dashboard.monthSummary.defaultTitles.categories",
      ),
    ).toBeTruthy();
    expect(screen.getByText("Salary")).toBeTruthy();
    expect(
      screen.queryByText("_pages:home.dashboard.monthSummary.sections.income"),
    ).toBeNull();
    expect(
      screen.getByText("_pages:home.dashboard.monthSummary.total"),
    ).toBeTruthy();
    expect(
      screen.queryByText("_pages:home.dashboard.monthSummary.available"),
    ).toBeNull();
  });

  it("CATEGORIES view narrows to a line id", () => {
    renderCard('{"view":"CATEGORIES","categoryIds":[10]}');

    expect(screen.getByText("Salary")).toBeTruthy();
    renderCard('{"view":"CATEGORIES","categoryIds":[999]}');
    expect(
      screen.getByText("_pages:home.dashboard.monthSummary.empty"),
    ).toBeTruthy();
  });

  it("CATEGORIES view keeps the whole picked group", () => {
    renderCard('{"view":"CATEGORIES","groupIds":[999]}');
    expect(
      screen.getByText("_pages:home.dashboard.monthSummary.empty"),
    ).toBeTruthy();
  });

  it("a stored ACCOUNTS view renders as unfiltered categories", () => {
    renderCard('{"view":"ACCOUNTS"}');

    expect(
      screen.getByText(
        "_pages:home.dashboard.monthSummary.defaultTitles.categories",
      ),
    ).toBeTruthy();
    expect(screen.getByText("Salary")).toBeTruthy();
    expect(
      screen.queryByText("_pages:home.dashboard.monthSummary.available"),
    ).toBeNull();
    expect(
      screen.queryByText("_pages:home.dashboard.monthSummary.accounts"),
    ).toBeNull();
  });
});
