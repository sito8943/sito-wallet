import { describe, it, expect, vi, afterEach } from "vitest";
import {
  act,
  createEvent,
  fireEvent,
  render,
  screen,
} from "@testing-library/react";

vi.mock("@use-gesture/react", () => ({
  useDrag: () => () => ({}),
}));

vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key: string) => key,
  }),
}));

vi.mock("@sito/dashboard-app", () => ({
  classNames: (...classes: Array<string | false | null | undefined>) =>
    classes.filter(Boolean).join(" "),
  Actions: ({
    actions,
    showTooltips,
  }: {
    actions: unknown[];
    showTooltips?: boolean;
  }) => (
    <div
      data-testid="actions-count"
      data-show-tooltips={String(showTooltips ?? true)}
    >
      {actions.length}
    </div>
  ),
}));

import { ItemCard } from "../ItemCard";
import { ItemCardTitle } from "../ItemCardTitle";

const defaultAction = {
  id: "edit",
  tooltip: "Edit",
  icon: <span>*</span>,
  onClick: () => undefined,
};

afterEach(() => {
  vi.useRealTimers();
  Object.defineProperty(window.navigator, "maxTouchPoints", {
    configurable: true,
    value: 0,
  });
  Object.defineProperty(window, "matchMedia", {
    configurable: true,
    value: undefined,
  });
});

describe("ItemCard", () => {
  it("calls onClick when clicking a normal card", () => {
    const onClick = vi.fn();

    render(
      <ItemCard
        title="Title"
        name="Edit item"
        deleted={false}
        onClick={onClick}
        actions={[defaultAction]}
      >
        <span>Content</span>
      </ItemCard>,
    );

    fireEvent.click(screen.getByText("Content"));

    expect(onClick).toHaveBeenCalledTimes(1);
    expect(screen.getByTestId("actions-count")).toHaveTextContent("1");
  });

  it("drops focus on a mouse click so a closing dialog can't ring it", () => {
    render(
      <ItemCard
        title="Title"
        name="Edit item"
        deleted={false}
        onClick={vi.fn()}
        actions={[defaultAction]}
      >
        <span>Content</span>
      </ItemCard>,
    );

    const card = screen.getByRole("button", { name: "Edit item" });
    card.focus();
    fireEvent.click(card, { detail: 1 });
    expect(card).not.toHaveFocus();

    card.focus();
    fireEvent.keyDown(card, { key: "Enter" });
    expect(card).toHaveFocus();
  });

  it("toggles selection and hides actions in selection mode", () => {
    const onClick = vi.fn();
    const onToggleSelection = vi.fn();

    render(
      <ItemCard
        title="Title"
        name="Edit item"
        deleted={false}
        onClick={onClick}
        onToggleSelection={onToggleSelection}
        selectionMode
        actions={[defaultAction]}
      >
        <span>Content</span>
      </ItemCard>,
    );

    fireEvent.click(screen.getByText("Content"));

    expect(onToggleSelection).toHaveBeenCalledTimes(1);
    expect(onClick).not.toHaveBeenCalled();
    expect(screen.getByTestId("actions-count")).toHaveTextContent("0");
  });

  it("fires long press callback and ignores follow-up click", () => {
    vi.useFakeTimers();

    const onClick = vi.fn();
    const onLongPressSelection = vi.fn();

    render(
      <ItemCard
        title="Title"
        name="Edit item"
        deleted={false}
        onClick={onClick}
        onLongPressSelection={onLongPressSelection}
        actions={[defaultAction]}
      >
        <span>Content</span>
      </ItemCard>,
    );

    const content = screen.getByText("Content");

    fireEvent.touchStart(content);
    act(() => {
      vi.advanceTimersByTime(500);
    });
    fireEvent.touchEnd(content);
    fireEvent.click(content);

    expect(onLongPressSelection).toHaveBeenCalledTimes(1);
    expect(onClick).not.toHaveBeenCalled();
  });

  it("prevents the mobile context menu when long press selection is enabled", () => {
    Object.defineProperty(window.navigator, "maxTouchPoints", {
      configurable: true,
      value: 1,
    });

    render(
      <ItemCard
        title="Title"
        name="Edit item"
        deleted={false}
        onLongPressSelection={() => undefined}
        actions={[defaultAction]}
      >
        <span>Content</span>
      </ItemCard>,
    );

    const content = screen.getByText("Content");
    const contextMenuEvent = createEvent.contextMenu(content);

    fireEvent(content, contextMenuEvent);

    expect(contextMenuEvent.defaultPrevented).toBe(true);
  });

  it("disables action tooltips on devices without hover support", () => {
    Object.defineProperty(window, "matchMedia", {
      configurable: true,
      value: vi.fn().mockImplementation((query: string) => ({
        matches:
          query === "(hover: hover)" ? false : query === "(pointer: coarse)",
      })),
    });

    render(
      <ItemCard
        title="Title"
        name="Edit item"
        deleted={false}
        actions={[defaultAction]}
      >
        <span>Content</span>
      </ItemCard>,
    );

    expect(screen.getByTestId("actions-count")).toHaveAttribute(
      "data-show-tooltips",
      "false",
    );
  });
  it("activates with Enter and Space from the keyboard", () => {
    const onClick = vi.fn();

    render(
      <ItemCard
        title="Title"
        name="Edit item"
        deleted={false}
        onClick={onClick}
        actions={[]}
      >
        <span>Content</span>
      </ItemCard>,
    );

    const card = screen.getByRole("button", { name: "Edit item" });
    expect(card).toHaveAttribute("tabindex", "0");

    fireEvent.keyDown(card, { key: "Enter" });
    fireEvent.keyDown(card, { key: " " });
    fireEvent.keyDown(card, { key: "a" });

    expect(onClick).toHaveBeenCalledTimes(2);
  });

  it("ignores activation keys coming from nested controls", () => {
    const onClick = vi.fn();

    render(
      <ItemCard
        title="Title"
        name="Edit item"
        deleted={false}
        onClick={onClick}
        actions={[]}
      >
        <button type="button">Nested</button>
      </ItemCard>,
    );

    fireEvent.keyDown(screen.getByText("Nested"), { key: "Enter" });

    expect(onClick).not.toHaveBeenCalled();
  });

  it("is not focusable or labelled as a button without onClick", () => {
    render(
      <ItemCard title="Title" name="Edit item" deleted={false} actions={[]}>
        <span>Content</span>
      </ItemCard>,
    );

    expect(screen.queryByRole("button")).not.toBeInTheDocument();
    expect(screen.queryByLabelText("Edit item")).not.toBeInTheDocument();
    expect(screen.getByText("Content").parentElement).not.toHaveAttribute(
      "tabindex",
    );
  });

  it("gives nested titles the deleted colour of a deleted card", () => {
    const { rerender } = render(
      <ItemCard
        title={<ItemCardTitle>Custom</ItemCardTitle>}
        name="Edit item"
        deleted
        actions={[]}
      >
        {null}
      </ItemCard>,
    );

    expect(screen.getByText("Custom")).toHaveClass("item-card-title--deleted");

    rerender(
      <ItemCard title="Plain" name="Edit item" deleted actions={[]}>
        {null}
      </ItemCard>,
    );
    expect(screen.getByText("Plain")).toHaveClass("item-card-title--deleted");

    rerender(
      <ItemCard
        title={<ItemCardTitle>Custom</ItemCardTitle>}
        name="Edit item"
        deleted={false}
        actions={[]}
      >
        {null}
      </ItemCard>,
    );
    expect(screen.getByText("Custom")).toHaveClass("item-card-title--active");
  });
});
