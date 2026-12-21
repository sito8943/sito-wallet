import { describe, expect, it } from "vitest";

import type { TransactionDto } from "lib";

import { getPriceHistoryRows, groupPriceHistoryByProduct } from "../utils";

const milk = { id: 1, name: "LECHE ENTERA", alias: "Leche" };
const bread = { id: 2, name: "PAN", alias: null };

const tx = (
  id: number,
  date: string,
  lines: {
    id: number;
    product: typeof milk | typeof bread;
    unitPrice: number;
    quantity: number;
  }[],
) =>
  ({
    id,
    date,
    amount: 0,
    description: null,
    auto: false,
    account: {
      id: 1,
      name: "Main",
      currency: { id: 1, name: "EUR", symbol: "€" },
    },
    purchaseProvider: { id: 9, name: "Consum" },
    products: lines,
  }) as unknown as TransactionDto;

const transactions = [
  tx(10, "2026-12-20", [
    { id: 100, product: milk, unitPrice: 1.05, quantity: 2 },
    { id: 101, product: bread, unitPrice: 0.8, quantity: 1 },
  ]),
  tx(11, "2026-12-01", [
    { id: 110, product: milk, unitPrice: 0.99, quantity: 1 },
  ]),
];

describe("getPriceHistoryRows", () => {
  it("keeps only the product's lines with seller, date and total", () => {
    const rows = getPriceHistoryRows(transactions, 1);
    expect(rows.map((row) => row.unitPrice)).toEqual([1.05, 0.99]);
    expect(rows[0]).toMatchObject({
      transactionId: 10,
      date: "2026-12-20",
      total: 2.1,
      seller: { name: "Consum" },
    });
  });

  it("keeps every line when no product is given", () => {
    expect(getPriceHistoryRows(transactions)).toHaveLength(3);
  });
});

describe("groupPriceHistoryByProduct", () => {
  it("groups by product sorted by label, rows newest first", () => {
    const groups = groupPriceHistoryByProduct(
      getPriceHistoryRows(transactions),
      "es",
    );
    expect(groups.map((group) => group.productId)).toEqual([1, 2]);
    expect(groups[0].rows.map((row) => row.date)).toEqual([
      "2026-12-20",
      "2026-12-01",
    ]);
  });
});
