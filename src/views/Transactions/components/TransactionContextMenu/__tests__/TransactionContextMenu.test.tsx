import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";

const mockTrack = vi.fn();
vi.mock("providers", () => ({
  useTrackFeature: () => mockTrack,
}));

vi.mock("react-i18next", () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

import { TransactionContextMenu } from "../TransactionContextMenu";
import { useTransactionContextMenu } from "../useTransactionContextMenu";

type HarnessProps = { onDelete: (id: number) => void };

const Harness = ({ onDelete }: HarnessProps) => {
  const { openMenu, menuProps } = useTransactionContextMenu({ onDelete });

  return (
    <>
      <button
        type="button"
        onContextMenu={(event) => {
          event.preventDefault();
          openMenu(7, { x: event.clientX, y: event.clientY });
        }}
      >
        Coffee
      </button>
      <TransactionContextMenu {...menuProps} />
    </>
  );
};

describe("TransactionContextMenu", () => {
  it("opens on right click with a Delete item", () => {
    render(<Harness onDelete={vi.fn()} />);

    expect(screen.queryByRole("menu")).not.toBeInTheDocument();

    fireEvent.contextMenu(screen.getByRole("button", { name: "Coffee" }), {
      clientX: 40,
      clientY: 50,
    });

    expect(
      screen.getByRole("menu", {
        name: "_pages:transactions.contextMenu.label",
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("menuitem", {
        name: "_pages:transactions.contextMenu.delete",
      }),
    ).toBeInTheDocument();
  });

  it("asks to delete the clicked transaction and closes the menu", () => {
    const onDelete = vi.fn();
    render(<Harness onDelete={onDelete} />);

    fireEvent.contextMenu(screen.getByRole("button", { name: "Coffee" }));
    fireEvent.click(
      screen.getByRole("menuitem", {
        name: "_pages:transactions.contextMenu.delete",
      }),
    );

    expect(onDelete).toHaveBeenCalledWith(7);
    expect(mockTrack).toHaveBeenCalledWith("context_menu.transaction_delete");
    expect(screen.getByRole("menu", { hidden: true })).toHaveAttribute(
      "data-state",
      "closed",
    );
  });
});
