import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";

import { MonthSummaryPeriod } from "lib";

vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key: string, options?: { month?: string }) =>
      options?.month ? `${key}|${options.month}` : key,
    i18n: { language: "en" },
  }),
}));

vi.mock("@sito/dashboard-app", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@sito/dashboard-app")>()),
  Chip: ({ text }: { text: React.ReactNode }) => <span>{text}</span>,
}));

import { ActiveFilters } from "./ActiveFilters";

const monthName = (offset: number) =>
  new Intl.DateTimeFormat("en", { month: "long" }).format(
    new Date(new Date().getFullYear(), new Date().getMonth() + offset, 1),
  );

describe("ActiveFilters", () => {
  it("shows the month for the whole-month period", () => {
    render(
      <ActiveFilters
        accountsInOwnCurrency={false}
        period={MonthSummaryPeriod.Month}
        month="CURRENT"
      />,
    );
    expect(screen.getByText(monthName(0))).toBeTruthy();
  });

  it("shows month and week", () => {
    render(
      <ActiveFilters
        accountsInOwnCurrency={false}
        period={MonthSummaryPeriod.Week2}
        month="CURRENT"
      />,
    );
    expect(
      screen.getByText(
        `${monthName(0)} · _pages:home.dashboard.monthSummary.periods.W2`,
      ),
    ).toBeTruthy();
  });

  it("shows the year-until-month text for the previous month", () => {
    render(
      <ActiveFilters
        accountsInOwnCurrency={false}
        period={MonthSummaryPeriod.Ytd}
        month="PREVIOUS"
      />,
    );
    expect(
      screen.getByText(
        `_pages:home.dashboard.monthSummary.ytdUntil|${monthName(-1)}`,
      ),
    ).toBeTruthy();
  });

  it("shows a badge per picked category", () => {
    render(
      <ActiveFilters
        categoryNames={["Salary", "Rent"]}
        accountsInOwnCurrency={false}
        period={MonthSummaryPeriod.Month}
        month="CURRENT"
        hidePeriod
      />,
    );
    expect(screen.getByText("Salary")).toBeTruthy();
    expect(screen.getByText("Rent")).toBeTruthy();
  });
});
