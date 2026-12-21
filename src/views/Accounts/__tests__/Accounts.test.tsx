import type { ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";

const { useInfiniteAccountsList, AccountCard, action, editOpenDialog } =
  vi.hoisted(() => ({
    useInfiniteAccountsList: vi.fn(),
    AccountCard: vi.fn(),
    editOpenDialog: vi.fn(),
    action: () => ({ action: () => ({ id: "action" }) }),
  }));

vi.mock("react-i18next", () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

vi.mock("@sito/dashboard-app", () => ({
  useDeleteDialog: action,
  useRestoreDialog: action,
  useExportActionMutate: action,
  useImportDialog: action,
  useNotification: () => ({ showErrorNotification: vi.fn() }),
  Page: ({ children }: { children: ReactNode }) => <div>{children}</div>,
  Empty: () => null,
  GlobalActions: { Add: "add" },
  ConfirmationDialog: () => null,
  ImportDialog: () => null,
  PrettyGrid: ({
    data,
    renderComponent,
  }: {
    data: { id: number }[];
    renderComponent: (item: { id: number }) => ReactNode;
  }) => (
    <>
      {data.map((item) => (
        <div key={item.id}>{renderComponent(item)}</div>
      ))}
    </>
  ),
}));

vi.mock("providers", () => ({
  useFeatureFlags: () => ({ isFeatureEnabled: () => true }),
  useManager: () => ({ Accounts: {} }),
  useRegisterBottomNavAction: vi.fn(),
}));

vi.mock("../components", () => ({
  AccountCard: (props: object) => {
    AccountCard(props);
    return <div data-testid="account-card" />;
  },
  AddAccountDialog: () => null,
  EditAccountDialog: () => null,
  AdjustBalanceDialog: () => null,
  AdjustRewardsDialog: () => null,
  TransferDialog: () => null,
}));

vi.mock("../../Transactions/components/AddTransactionDialog", () => ({
  AddTransactionDialog: () => null,
}));

vi.mock("components", () => ({
  LocalSearchInput: () => null,
  LocalSearchNoResults: () => null,
  EmptyList: () => null,
  MobileSelectionBar: () => null,
  QueryError: () => null,
}));

vi.mock("hooks", () => ({
  useListSearch: () => ({
    value: "",
    setValue: vi.fn(),
    query: "",
    clear: vi.fn(),
  }),
  useInfiniteAccountsList,
  AccountsQueryKeys: { all: () => ({ queryKey: ["accounts"] }) },
  useMobileNavbar: vi.fn(),
  useMobileMultiSelection: () => ({
    selectionMode: false,
    isSelected: () => false,
  }),
  useSwipeDeleteState: () => ({}),
  useMutationErrorHandler: () => vi.fn(),
  RESTORE_NAME_IN_USE_KEY: "_entities:base.restore.nameInUse",
}));

vi.mock("../hooks", () => ({
  useAddAccountDialog: () => ({ openDialog: vi.fn() }),
  useEditAccountDialog: () => ({ openDialog: editOpenDialog }),
  useViewTransactionsAction: action,
  useAdjustBalanceMutation: action,
  useAdjustRewardsMutation: action,
  useTransferDialog: action,
}));

vi.mock("../../Transactions/hooks/useAddTransaction", () => ({
  useAddTransaction: () => ({ openDialog: vi.fn() }),
}));

vi.mock("../../../components/Card/utils", () => ({
  getDeleteAction: () => undefined,
}));

vi.mock("lib", () => ({
  Tables: { Accounts: "accounts" },
  isFeatureDisabledBusinessError: () => false,
  defaultAccountsListFilters: {},
  normalizeListFilters: (filters: object) => filters,
}));

import { Accounts } from "../Accounts";

describe("Accounts page", () => {
  it("lists the accounts without their latest transactions", () => {
    useInfiniteAccountsList.mockReturnValue({
      data: { pages: [{ items: [{ id: 1, name: "Wallet" }] }] },
      isLoading: false,
      error: null,
    });

    render(<Accounts />);

    expect(useInfiniteAccountsList).toHaveBeenCalledWith({
      filters: expect.not.objectContaining({ includeLastTransactions: true }),
    });
    expect(screen.getByTestId("account-card")).toBeInTheDocument();
  });

  it("opens the edit dialog seeded with the card's account", () => {
    const account = { id: 1, name: "Wallet" };
    useInfiniteAccountsList.mockReturnValue({
      data: { pages: [{ items: [account] }] },
      isLoading: false,
      error: null,
    });

    render(<Accounts />);

    const [props] = AccountCard.mock.lastCall as [
      { onClick: (id: number) => void },
    ];
    props.onClick(account.id);

    expect(editOpenDialog).toHaveBeenCalledWith({ id: 1, entity: account });
  });
});
