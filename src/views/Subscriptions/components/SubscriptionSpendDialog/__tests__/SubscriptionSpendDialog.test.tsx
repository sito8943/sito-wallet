import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";

import { RenewalRangePreset } from "lib";

const forecastMock = vi.fn();

vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key: string, values?: Record<string, unknown>) =>
      values && "count" in values ? `${key} ${String(values.count)}` : key,
    i18n: { language: "en" },
  }),
}));

vi.mock("@sito/dashboard-app", async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  Dialog: ({ open, children }: { open: boolean; children: React.ReactNode }) =>
    open ? <div>{children}</div> : null,
  Empty: ({ message }: { message: string }) => <p>{message}</p>,
  SelectInput: ({
    options,
    value,
    onChange,
    label,
  }: {
    options: { id: string; value: string }[];
    value: string;
    onChange: (e: { target: { value: string } }) => void;
    label: string;
  }) => (
    <select
      aria-label={label}
      value={value}
      onChange={(e) => onChange({ target: { value: e.target.value } })}
    >
      {options.map((option) => (
        <option key={option.id} value={option.id}>
          {option.value}
        </option>
      ))}
    </select>
  ),
}));

vi.mock("hooks", () => ({
  useSubscriptionsRenewalsForecast: (...args: unknown[]) =>
    forecastMock(...args),
}));

vi.mock("hooks/queries/useCurrenciesCommon", () => ({
  useCurrenciesCommon: () => ({
    data: [
      { id: 1, name: "EUR", symbol: "€", exchangeRate: null },
      { id: 2, name: "USD", symbol: "$", exchangeRate: 0.5 },
    ],
  }),
}));

// The components barrel pulls the PWA virtual module; load Money directly.
vi.mock("components", async () => ({
  Money: (await import("../../../../../components/Money")).Money,
  EntityAvatar: () => null,
  QueryError: () => <p>query-error</p>,
}));

const { SubscriptionSpendDialog } = await import("../SubscriptionSpendDialog");

const data = {
  from: "2026-12-01T00:00:00",
  to: "2026-12-31T23:59:59",
  count: 3,
  totals: [],
  baseCurrency: { id: 1, name: "EUR", symbol: "€" },
  totalInBase: 50,
  missingRateCurrencyIds: [],
  renewals: [
    {
      subscriptionId: 1,
      subscriptionName: "Netflix",
      providerName: null,
      amount: 10,
      currency: "EUR",
      convertedAmount: 10,
      nextRenewalAt: "2026-12-10T10:00:00",
    },
    {
      subscriptionId: 2,
      subscriptionName: "Spotify",
      providerName: null,
      amount: 40,
      currency: "USD",
      convertedAmount: 20,
      nextRenewalAt: "2026-12-12T10:00:00",
    },
    {
      subscriptionId: 2,
      subscriptionName: "Spotify",
      providerName: null,
      amount: 40,
      currency: "USD",
      convertedAmount: 20,
      nextRenewalAt: "2026-12-20T10:00:00",
    },
  ],
};

const Harness = () => {
  const [period, setPeriod] = useState<string>(RenewalRangePreset.CurrentMonth);
  return (
    <SubscriptionSpendDialog
      open
      closeDialog={() => {}}
      period={period as never}
      onPeriodChange={setPeriod as never}
    />
  );
};

describe("SubscriptionSpendDialog", () => {
  it("shows the base-currency total and a breakdown sorted by amount", () => {
    forecastMock.mockReturnValue({ data, isLoading: false, error: null });
    render(<Harness />);

    // totalInBase comes from the backend
    expect(screen.getByText(/50\.00/)).toBeTruthy();
    const titles = screen
      .getAllByRole("listitem")
      .map((item) => item.textContent ?? "");
    expect(titles[0]).toContain("Spotify");
    expect(titles[0]).toContain("2");
    expect(titles[1]).toContain("Netflix");
  });

  it("queries the forecast again when the period changes", () => {
    forecastMock.mockReturnValue({ data, isLoading: false, error: null });
    render(<Harness />);

    expect(forecastMock.mock.calls.at(-1)?.[0]).toMatchObject({
      range: "CURRENT_MONTH",
    });

    fireEvent.change(
      screen.getByLabelText("_pages:subscriptions.spend.period"),
      { target: { value: "NEXT_6_MONTHS" } },
    );

    const last = forecastMock.mock.calls.at(-1)?.[0];
    expect(last.range).toBeUndefined();
    expect(last.from).toMatch(/T00:00:00$/);
    expect(last.to).toMatch(/T23:59:59$/);
  });

  it("shows the error panel when the query fails", () => {
    forecastMock.mockReturnValue({
      data: undefined,
      isLoading: false,
      error: new Error("boom"),
    });
    render(<Harness />);
    expect(screen.getByText("query-error")).toBeTruthy();
  });
});
