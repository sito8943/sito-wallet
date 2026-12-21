import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";

type ToolbarAction = {
  id: string;
  tooltip?: string;
  onClick: () => void;
};

const mobileNavbar = vi.fn();

vi.mock("react-router-dom", () => ({ useNavigate: () => vi.fn() }));

vi.mock("@sito/dashboard-app", async (importOriginal) => {
  let seq = 0;
  const dialog = () => {
    const id = `action-${seq++}`;
    return { action: () => ({ id }), handleClose: vi.fn() };
  };
  return {
    ...(await importOriginal<Record<string, unknown>>()),
    useNotification: () => ({ showErrorNotification: vi.fn() }),
    useDeleteDialog: dialog,
    useRestoreDialog: dialog,
    useExportActionMutate: dialog,
    useImportDialog: dialog,
    ConfirmationDialog: () => null,
    ImportDialog: () => null,
    Empty: () => null,
    PrettyGrid: () => null,
    Page: ({
      actions,
      children,
    }: {
      actions: ToolbarAction[];
      children: React.ReactNode;
    }) => (
      <div>
        {actions.map((action) => (
          <button
            key={action.id}
            type="button"
            aria-label={action.tooltip}
            onClick={action.onClick}
          />
        ))}
        {children}
      </div>
    ),
  };
});

vi.mock("@sito/dashboard", async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  useTranslation: () => ({ t: (key: string) => key }),
}));

vi.mock("hooks", () => ({
  useListSearch: () => ({
    value: "",
    setValue: vi.fn(),
    query: "",
    clear: vi.fn(),
  }),
  SubscriptionsQueryKeys: { all: () => ({ queryKey: ["subscriptions"] }) },
  useInfiniteSubscriptionsList: () => ({
    data: { pages: [] },
    isLoading: false,
    error: null,
  }),
  useMobileMultiSelection: () => ({}),
  useMobileNavbar: (...args: unknown[]) => mobileNavbar(...args),
  useSwipeDeleteState: () => ({ handleDialogClose: vi.fn() }),
}));

vi.mock("providers", () => ({
  useManager: () => ({ Subscriptions: {} }),
  useRegisterBottomNavAction: vi.fn(),
}));

vi.mock("components", () => ({
  LocalSearchInput: () => null,
  LocalSearchNoResults: () => null,
  EmptyList: () => null,
  MobileSelectionBar: () => null,
  QueryError: () => null,
}));

vi.mock("../../../components/Card/utils", () => ({
  getDeleteAction: () => undefined,
}));

vi.mock("../hooks", () => ({
  useAddSubscriptionBillingLogDialog: () => ({ action: () => ({ id: "log" }) }),
}));

vi.mock("../components", async () => ({
  AddSubscriptionBillingLogDialog: () => null,
  SubscriptionCard: () => null,
  SubscriptionSpendDialog: ({ open }: { open: boolean }) =>
    open ? <div>spend-dialog</div> : null,
  useSubscriptionSpendDialog: (
    await import("../components/SubscriptionSpendDialog/useSubscriptionSpendDialog")
  ).useSubscriptionSpendDialog,
}));

const { Subscriptions } = await import("../Subscriptions");

describe("Subscriptions page spending action", () => {
  it("opens the spending dialog from the page toolbar", () => {
    render(<Subscriptions />);

    expect(screen.queryByText("spend-dialog")).toBeNull();

    fireEvent.click(
      screen.getByRole("button", { name: "_pages:subscriptions.spend.action" }),
    );

    expect(screen.getByText("spend-dialog")).toBeTruthy();
  });

  it("also exposes the action in the mobile navbar menu", () => {
    render(<Subscriptions />);
    const actions = mobileNavbar.mock.calls.at(-1)?.[1] as ToolbarAction[];
    expect(actions.map((action) => action.id)).toContain("subscription-spend");
  });
});
