import { describe, it, expect, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { useForm } from "react-hook-form";
import type { ReactNode } from "react";

vi.mock("react-i18next", () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

vi.mock("@sito/dashboard-app", () => ({
  FormDialog: ({
    handleClose,
    closeOnBackdropClick,
    children,
  }: {
    handleClose: () => void;
    closeOnBackdropClick?: boolean;
    children?: ReactNode;
  }) => (
    <div data-backdrop-close={String(closeOnBackdropClick)}>
      <button onClick={handleClose}>close</button>
      {children}
    </div>
  ),
  ConfirmationDialog: ({
    open,
    handleSubmit,
    handleClose,
  }: {
    open?: boolean;
    handleSubmit: () => void;
    handleClose: () => void;
  }) =>
    open ? (
      <div>
        <p>confirm</p>
        <button onClick={handleSubmit}>discard</button>
        <button onClick={handleClose}>keep</button>
      </div>
    ) : null,
}));

import { FormDialog } from "../FormDialog";

type FormType = { name: string };

const Harness = ({ onClose }: { onClose: () => void }) => {
  const form = useForm<FormType>({ defaultValues: { name: "" } });
  return (
    <>
      <button onClick={() => form.setValue("name", "x", { shouldDirty: true })}>
        edit
      </button>
      <FormDialog<FormType>
        title="t"
        open
        handleClose={onClose}
        control={form.control}
        getValues={form.getValues}
        handleSubmit={form.handleSubmit}
        onSubmit={() => undefined}
      />
    </>
  );
};

describe("FormDialog", () => {
  it("closes at once when the form is clean", () => {
    const onClose = vi.fn();
    render(<Harness onClose={onClose} />);
    fireEvent.click(screen.getByText("close"));
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(screen.queryByText("confirm")).toBeNull();
  });

  it("asks before closing a dirty form, and closes only on confirm", () => {
    const onClose = vi.fn();
    render(<Harness onClose={onClose} />);
    fireEvent.click(screen.getByText("edit"));
    fireEvent.click(screen.getByText("close"));
    expect(onClose).not.toHaveBeenCalled();
    expect(screen.getByText("confirm")).toBeTruthy();

    fireEvent.click(screen.getByText("keep"));
    expect(onClose).not.toHaveBeenCalled();
    expect(screen.queryByText("confirm")).toBeNull();

    fireEvent.click(screen.getByText("close"));
    fireEvent.click(screen.getByText("discard"));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("lets a click outside request the close", () => {
    const { container } = render(<Harness onClose={vi.fn()} />);
    expect(
      container.querySelector("[data-backdrop-close='true']"),
    ).not.toBeNull();
  });
});
