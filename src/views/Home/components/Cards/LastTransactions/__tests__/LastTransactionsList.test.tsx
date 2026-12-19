import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";

import type { TransactionDto } from "lib";

const mockOpenDelete = vi.fn();

vi.mock("providers", () => ({
  useTrackFeature: () => vi.fn(),
}));

vi.mock("react-i18next", () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

vi.mock("@sito/dashboard-app", () => ({
  ConfirmationDialog: ({ open, title }: { open: boolean; title: string }) =>
    open ? <div role="dialog" aria-label={title} /> : null,
}));

vi.mock("views/Transactions", async () => {
  const menu = await vi.importActual<
    typeof import("views/Transactions/components/TransactionContextMenu")
  >("views/Transactions/components/TransactionContextMenu");

  return {
    TransactionContextMenu: menu.TransactionContextMenu,
    useTransactionContextMenu: menu.useTransactionContextMenu,
    useDeleteTransactionDialog: () => {
      const [open, setOpen] = useState(false);
      return {
        open,
        title: "confirm-delete",
        onClick: (ids: number[]) => {
          mockOpenDelete(ids);
          setOpen(true);
        },
      };
    },
    TransactionCard: ({
      id,
      description,
      onOpenContextMenu,
    }: {
      id: number;
      description: string;
      onOpenContextMenu?: (
        id: number,
        position: { x: number; y: number },
      ) => void;
    }) => (
      <button
        type="button"
        onContextMenu={(event) => {
          event.preventDefault();
          onOpenContextMenu?.(id, { x: event.clientX, y: event.clientY });
        }}
      >
        {description}
      </button>
    ),
  };
});

import { LastTransactionsList } from "../LastTransactionsList";

const transactions = [
  { id: 3, description: "Coffee" },
  { id: 4, description: "Bread" },
] as TransactionDto[];

describe("LastTransactionsList context menu", () => {
  it("right click → Delete opens the delete confirmation", () => {
    render(
      <LastTransactionsList
        transactions={transactions}
        isLoading={false}
        onClick={vi.fn()}
      />,
    );

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    fireEvent.contextMenu(screen.getByRole("button", { name: "Bread" }), {
      clientX: 20,
      clientY: 30,
    });
    fireEvent.click(
      screen.getByRole("menuitem", {
        name: "_pages:transactions.contextMenu.delete",
      }),
    );

    expect(mockOpenDelete).toHaveBeenCalledWith([4]);
    expect(
      screen.getByRole("dialog", { name: "confirm-delete" }),
    ).toBeInTheDocument();
  });
});
