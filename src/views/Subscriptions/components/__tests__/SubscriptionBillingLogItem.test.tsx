import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";

import type { SubscriptionBillingLogDto } from "lib";

vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key: string, values?: Record<string, unknown>) =>
      values && "amount" in values ? `${key} ${String(values.amount)}` : key,
    i18n: { language: "en" },
  }),
}));

vi.mock("@sito/dashboard-app", async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  IconButton: ({
    onClick,
    "aria-label": ariaLabel,
  }: {
    onClick: () => void;
    "aria-label": string;
  }) => (
    <button type="button" aria-label={ariaLabel} onClick={onClick}>
      icon
    </button>
  ),
}));

vi.mock("@sito/dashboard", async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  classNames: (...classes: Array<string | false | null | undefined>) =>
    classes.filter(Boolean).join(" "),
}));

// The components barrel pulls the PWA virtual module; load Money directly.
vi.mock("components", async () => ({
  Money: (await import("../../../../components/Money")).Money,
  ActivityItem: (await import("../../../../components/ActivityItem"))
    .ActivityItem,
}));

const { SubscriptionBillingLogItem } =
  await import("../SubscriptionBillingLogItem");

const baseLog: SubscriptionBillingLogDto = {
  id: 1,
  amount: 1234.5,
  paidAt: "2026-11-01T10:00:00",
  currency: { id: 1, name: "Euro", symbol: "€" },
  note: "Netflix",
  createdAt: new Date(),
  updatedAt: new Date(),
  deletedAt: null,
};

describe("SubscriptionBillingLogItem", () => {
  it("edits the payment on click, with or without a transaction", () => {
    const onEdit = vi.fn();
    const log = { ...baseLog, transactionId: null };
    render(
      <ul>
        <SubscriptionBillingLogItem log={log} onEdit={onEdit} />
      </ul>,
    );

    const button = screen.getByRole("button", {
      name: "_pages:subscriptions.actions.billingLog.openBillingLog 1,234.50 €",
    });
    expect(button).toHaveClass("activity-item-main");
    expect(screen.getByRole("listitem")).toHaveClass(
      "activity-item",
      "activity-item--clickable",
    );

    fireEvent.click(button);
    expect(onEdit).toHaveBeenCalledWith(log);
  });

  it("has no separate edit button", () => {
    render(
      <ul>
        <SubscriptionBillingLogItem
          log={{ ...baseLog, transactionId: 42 }}
          onEdit={vi.fn()}
          onDelete={vi.fn()}
        />
      </ul>,
    );

    expect(
      screen.queryByRole("button", {
        name: "_pages:subscriptions.actions.editBillingLog.text",
      }),
    ).toBeNull();
  });

  it("stays non-interactive without an edit handler", () => {
    render(
      <ul>
        <SubscriptionBillingLogItem log={{ ...baseLog, transactionId: 42 }} />
      </ul>,
    );

    expect(screen.queryByRole("button")).toBeNull();
    const item = screen.getByRole("listitem");
    expect(item).not.toHaveClass("activity-item--clickable");
    expect(item.querySelector(".activity-item-amount")).toHaveTextContent(
      "1,234.50 €",
    );
    expect(screen.getByText("€")).toHaveAttribute(
      "data-tooltip-content",
      "Euro",
    );
  });

  it("offers delete beside the clickable log without nesting buttons", () => {
    const onEdit = vi.fn();
    const onDelete = vi.fn();
    const log = { ...baseLog, transactionId: 42 };
    render(
      <ul>
        <SubscriptionBillingLogItem
          log={log}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      </ul>,
    );

    const deleteButton = screen.getByRole("button", {
      name: "_pages:subscriptions.actions.deleteBillingLog.text",
    });
    expect(deleteButton.closest(".activity-item-main")).toBeNull();

    fireEvent.click(deleteButton);
    expect(onDelete).toHaveBeenCalledWith(log);
    expect(onEdit).not.toHaveBeenCalled();
  });
});
