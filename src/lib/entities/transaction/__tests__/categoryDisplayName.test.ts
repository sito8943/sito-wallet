import { describe, expect, it } from "vitest";
import type { TFunction } from "i18next";

import { getTransactionCategoryDisplayName } from "../utils";

const t = ((key: string) => key) as unknown as TFunction;

describe("getTransactionCategoryDisplayName", () => {
  it("translates transfer-in by auto name", () => {
    expect(
      getTransactionCategoryDisplayName({ name: "transfer-in", auto: true }, t),
    ).toBe("_entities:transactionCategory.name.transferIn");
  });

  it("translates transfer-out by systemKey", () => {
    expect(
      getTransactionCategoryDisplayName(
        { name: "x", auto: true, systemKey: "TRANSFER_OUT" },
        t,
      ),
    ).toBe("_entities:transactionCategory.name.transferOut");
  });

  it("uses the init text for other auto categories", () => {
    expect(
      getTransactionCategoryDisplayName({ name: "foo", auto: true }, t),
    ).toBe("_entities:transactionCategory.name.init");
  });

  it("keeps user category names, even if named transfer-in", () => {
    expect(
      getTransactionCategoryDisplayName(
        { name: "transfer-in", auto: false },
        t,
      ),
    ).toBe("transfer-in");
    expect(
      getTransactionCategoryDisplayName({ name: "Food", auto: false }, t),
    ).toBe("Food");
  });
});
