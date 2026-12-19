import { describe, expect, it } from "vitest";
import type { TFunction } from "i18next";

import { TransactionType } from "lib";
import en from "../../../../lang/en/_entities.json";
import es from "../../../../lang/es/_entities.json";

import {
  getTransferRouteLabel,
  isAutoTransferDescription,
  transferRoute,
} from "../transferRoute";

const t = ((key: string, options?: { from: string; to: string }) =>
  `${key}:${options?.from}>${options?.to}`) as unknown as TFunction;

const category = (type: TransactionType, systemKey?: string) =>
  ({ id: 1, name: "c", type, auto: true, color: null, systemKey }) as never;

const base = {
  account: { id: 1, name: "Cash", currency: null },
  transferPeerAccountName: "Savings",
  description: null,
};

describe("transferRoute", () => {
  it("is null without a transfer peer", () => {
    expect(
      transferRoute({
        ...base,
        transferPeerAccountName: null,
        categories: [category(TransactionType.Out)],
      }),
    ).toBeNull();
  });

  it("reads the direction from the system category", () => {
    expect(
      transferRoute({
        ...base,
        categories: [category(TransactionType.In, "TRANSFER_OUT")],
      }),
    ).toEqual({ from: "Cash", to: "Savings" });
    expect(
      transferRoute({
        ...base,
        categories: [category(TransactionType.Out, "TRANSFER_IN")],
      }),
    ).toEqual({ from: "Savings", to: "Cash" });
  });

  it("falls back to the type: expense is outgoing", () => {
    expect(
      transferRoute({ ...base, categories: [category(TransactionType.Out)] }),
    ).toEqual({ from: "Cash", to: "Savings" });
    expect(
      transferRoute({ ...base, categories: [category(TransactionType.In)] }),
    ).toEqual({ from: "Savings", to: "Cash" });
  });
});

describe("getTransferRouteLabel", () => {
  const categories = [category(TransactionType.Out)];

  it("is null without a peer", () => {
    expect(
      getTransferRouteLabel(
        { ...base, transferPeerAccountName: undefined, categories },
        t,
      ),
    ).toBeNull();
  });

  it("shows the route alone for no or auto descriptions", () => {
    const route = "_entities:transaction.transfer.route:Cash>Savings";
    expect(getTransferRouteLabel({ ...base, categories }, t)).toBe(route);
    expect(
      getTransferRouteLabel(
        { ...base, categories, description: "Transfer to Savings" },
        t,
      ),
    ).toBe(route);
  });

  it("appends the user's description", () => {
    expect(
      getTransferRouteLabel({ ...base, categories, description: "Rent" }, t),
    ).toBe("_entities:transaction.transfer.route:Cash>Savings · Rent");
  });

  it("recognizes the server's auto descriptions", () => {
    expect(isAutoTransferDescription("Transfer from Cash")).toBe(true);
    expect(isAutoTransferDescription("Transfer rent")).toBe(false);
    expect(isAutoTransferDescription("Transferencia entre cuentas")).toBe(true);
    expect(isAutoTransferDescription("Transfer between accounts")).toBe(true);
    expect(isAutoTransferDescription("Transferencia entre cuentas extra")).toBe(
      false,
    );
  });
});

describe("transfer route translations", () => {
  it("lives where the label looks it up in every language", () => {
    expect(es.transaction.transfer.route).toBe("De {{from}} a {{to}}");
    expect(en.transaction.transfer.route).toBe("From {{from}} to {{to}}");
  });
});
