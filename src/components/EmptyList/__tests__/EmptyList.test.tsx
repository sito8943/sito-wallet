import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";

const mockTrack = vi.fn();
vi.mock("providers", () => ({
  useTrackFeature: () => mockTrack,
}));

import { EmptyList } from "../EmptyList";

const renderList = (props = {}) =>
  render(
    <EmptyList
      title="No accounts yet"
      text="Add one to get started."
      actionLabel="Add an account"
      onAction={vi.fn()}
      {...props}
    />,
  );

describe("EmptyList", () => {
  it("shows a headline, a sentence and one button", () => {
    renderList();

    expect(
      screen.getByRole("heading", { name: "No accounts yet" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Add one to get started.")).toBeInTheDocument();
    expect(screen.getAllByRole("button")).toHaveLength(1);
  });

  it("counts and runs the add action", () => {
    const onAction = vi.fn();
    renderList({ onAction });

    fireEvent.click(screen.getByRole("button", { name: "Add an account" }));

    expect(mockTrack).toHaveBeenCalledWith("empty.add");
    expect(onAction).toHaveBeenCalledTimes(1);
  });

  it("disables the button while the list is still loading", () => {
    renderList({ disabled: true });

    expect(screen.getByRole("button")).toBeDisabled();
  });
});
