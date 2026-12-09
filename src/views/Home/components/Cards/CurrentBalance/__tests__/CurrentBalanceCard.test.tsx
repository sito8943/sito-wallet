import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";

vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key: string) => key,
    i18n: { language: "en" },
  }),
}));

vi.mock("@sito/dashboard-app", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@sito/dashboard-app")>()),
  IconButton: () => null,
  useDialog: () => ({ open: false, handleOpen: vi.fn(), handleClose: vi.fn() }),
}));

const mockUseAccountById = vi.fn();
const mockUseAccountsList = vi.fn();
vi.mock("hooks", () => ({
  useAccountById: (props: unknown) => mockUseAccountById(props),
  useAccountsList: (props: unknown) => mockUseAccountsList(props),
}));

vi.mock("../../../../../Accounts/hooks", () => ({
  useAdjustBalanceMutation: () => ({ isLoading: false, action: vi.fn() }),
  useTransferDialog: () => ({ canTransfer: () => true }),
}));
vi.mock("../../../../../Transactions/hooks", () => ({
  useAddTransaction: () => ({ openDialog: vi.fn() }),
}));
vi.mock("../../../../../Accounts/components/AdjustBalanceDialog", () => ({
  AdjustBalanceDialog: () => null,
}));
vi.mock("../../../../../Accounts/components/TransferDialog", () => ({
  TransferDialog: () => null,
}));
vi.mock("../../../../../Transactions/components", () => ({
  AddTransactionDialog: () => null,
}));
vi.mock("views/Transactions", () => ({ RecentTransactionsDialog: () => null }));
vi.mock("../../LastTransactions", () => ({ LastTransactionsList: () => null }));
vi.mock("../ConfigFormDialog", () => ({ ConfigFormDialog: () => null }));
vi.mock("../ActiveFilters", () => ({ ActiveFilters: () => null }));

vi.mock("components", () => ({
  Money: ({
    amount,
    currency,
  }: {
    amount: number;
    currency?: { symbol: string } | null;
  }) => <span>{`${amount}${currency?.symbol ?? ""}`}</span>,
}));

vi.mock("../../DashboardCard", () => ({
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

import { CurrentBalanceCard } from "../CurrentBalanceCard";

const usd = { id: 1, name: "Dollar", symbol: "$" };
const eur = { id: 2, name: "Euro", symbol: "€" };

const list = [
  { id: 1, name: "Zeta", position: 2, balance: 50, currency: usd },
  { id: 2, name: "Alpha", position: 1, balance: 70, currency: eur },
  { id: 3, name: "Gamma", position: 3, balance: 5, currency: usd },
];

const renderCard = (config: string | null) =>
  render(
    <CurrentBalanceCard
      {...({
        id: 1,
        title: "",
        config,
        user: null,
        onDelete: vi.fn(),
      } as unknown as Parameters<typeof CurrentBalanceCard>[0])}
    />,
  );

describe("CurrentBalanceCard", () => {
  beforeEach(() => {
    mockUseAccountById.mockReset();
    mockUseAccountsList.mockReset();
    mockUseAccountById.mockReturnValue({
      data: { id: 1, balance: 50, currency: usd },
      isLoading: false,
    });
    mockUseAccountsList.mockReturnValue({
      data: { items: list },
      isLoading: false,
    });
  });

  it("lists every account in order when none is picked", () => {
    renderCard('{"accounts":[]}');

    const rows = screen.getAllByRole("listitem").map((li) => li.textContent);
    expect(rows).toEqual(["Alpha70€", "Zeta50$", "Gamma5$"]);
    expect(
      screen.getByText("_pages:home.dashboard.currentBalance.defaultTitle"),
    ).toBeTruthy();
    expect(mockUseAccountsList).toHaveBeenCalledWith(
      expect.objectContaining({ enabled: true }),
    );
    expect(mockUseAccountById).toHaveBeenCalledWith(
      expect.objectContaining({ id: undefined }),
    );
  });

  it("lists only the picked accounts", () => {
    renderCard('{"accounts":[{"id":3},{"id":1}]}');

    expect(screen.getAllByRole("listitem").map((li) => li.textContent)).toEqual(
      ["Zeta50$", "Gamma5$"],
    );
  });

  it("reads the legacy account as a single-account card", () => {
    renderCard('{"account":{"id":1,"name":"Zeta"}}');

    expect(screen.queryAllByRole("listitem")).toHaveLength(0);
    expect(screen.getByText("50$")).toBeTruthy();
    expect(mockUseAccountById).toHaveBeenCalledWith(
      expect.objectContaining({ id: 1 }),
    );
    expect(mockUseAccountsList).toHaveBeenCalledWith(
      expect.objectContaining({ enabled: false }),
    );
  });

  it("ignores debts and last transactions with several accounts", () => {
    renderCard(
      '{"accounts":[{"id":1},{"id":2}],"showDebts":true,"showLastTransactions":true}',
    );

    expect(mockUseAccountById).toHaveBeenCalledWith({
      id: undefined,
      includePendingDebts: false,
      includeLastTransactions: false,
    });
  });
});
