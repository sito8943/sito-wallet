import { describe, expect, it } from "vitest";

import type { AccountDto } from "lib";
import {
  CONFIG_KEYS,
  formToDto,
  getActiveFiltersCount,
  parseFormConfig,
  selectBalanceAccounts,
} from "../utils";
import { mergeCardConfig } from "../../utils";

const acc = (id: number, name: string, position?: number) =>
  ({ id, name, position, balance: id * 10 }) as unknown as AccountDto;

describe("CurrentBalance config", () => {
  it("reads the legacy single account as a list", () => {
    expect(
      parseFormConfig('{"account":{"id":3,"name":"Cash"}}').accounts,
    ).toEqual([{ id: 3, name: "Cash" }]);
    expect(parseFormConfig('{"account":null}').accounts).toEqual([]);
    expect(parseFormConfig(null).accounts).toEqual([]);
  });

  it("prefers accounts over the legacy key", () => {
    expect(
      parseFormConfig('{"accounts":[{"id":1}],"account":{"id":9}}').accounts,
    ).toEqual([{ id: 1 }]);
  });

  it("writes accounts and mirrors the first one in account", () => {
    const form = {
      ...parseFormConfig(null),
      accounts: [
        { id: 1, name: "A" },
        { id: 2, name: "B" },
      ],
      userId: 1,
      id: 5,
    };
    const cfg = JSON.parse(formToDto(form).config);
    expect(cfg.accounts).toHaveLength(2);
    expect(cfg.account).toEqual({ id: 1, name: "A" });
    expect(
      JSON.parse(formToDto({ ...form, accounts: [] }).config).account,
    ).toBeNull();
  });

  it("merge-on-save keeps unknown keys and drops stale owned ones", () => {
    const next = formToDto({
      ...parseFormConfig(null),
      accounts: [],
      userId: 1,
      id: 5,
    }).config;
    const merged = JSON.parse(
      mergeCardConfig('{"other":1,"account":{"id":3}}', next, CONFIG_KEYS),
    );
    expect(merged.other).toBe(1);
    expect(merged.account).toBeNull();
  });

  it("counts one filter per picked account", () => {
    expect(getActiveFiltersCount(parseFormConfig(null))).toBe(0);
    expect(
      getActiveFiltersCount(
        parseFormConfig('{"accounts":[{"id":1},{"id":2}]}'),
      ),
    ).toBe(2);
  });
});

describe("selectBalanceAccounts", () => {
  const all = [acc(1, "B", 2), acc(2, "A", 1), acc(3, "C")];

  it("returns every account in manual order when none is picked", () => {
    expect(selectBalanceAccounts(all, []).map((a) => a.id)).toEqual([2, 1, 3]);
  });

  it("filters to the picked accounts and skips missing ones", () => {
    expect(
      selectBalanceAccounts(all, [{ id: 3 }, { id: 1 }, { id: 99 }]).map(
        (a) => a.id,
      ),
    ).toEqual([1, 3]);
  });
});
