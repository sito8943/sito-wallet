import { afterEach, describe, expect, it, vi } from "vitest";

import { mergeCardConfig, parseCardConfig } from "../utils";
import { parseFilterConfig } from "../WeeklySpent/utils";

type StoredType = { limit?: number };
type FormType = { limit: number };

const FALLBACK: FormType = { limit: 5 };
const toForm = (stored: StoredType): FormType => ({
  limit: stored.limit ?? FALLBACK.limit,
});

describe("parseCardConfig", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("maps the stored JSON to form values", () => {
    expect(parseCardConfig('{"limit":10}', FALLBACK, toForm)).toEqual({
      limit: 10,
    });
  });

  it("maps an empty object when there is no config", () => {
    expect(parseCardConfig(null, FALLBACK, toForm)).toEqual(FALLBACK);
    expect(parseCardConfig("", FALLBACK, toForm)).toEqual(FALLBACK);
  });

  it("logs and falls back silently on malformed JSON", () => {
    const consoleError = vi
      .spyOn(console, "error")
      .mockImplementation(() => {});

    expect(parseCardConfig("{not json", FALLBACK, toForm)).toBe(FALLBACK);
    expect(consoleError).toHaveBeenCalledTimes(1);
  });

  it("falls back when the mapping throws on an unexpected shape", () => {
    vi.spyOn(console, "error").mockImplementation(() => {});

    expect(
      parseCardConfig("null", FALLBACK, (stored: StoredType) => ({
        limit: stored.limit ?? 0,
      })),
    ).toBe(FALLBACK);
  });
});

describe("parseFilterConfig (weekly spent)", () => {
  it("reads the type and account ids", () => {
    expect(
      parseFilterConfig('{"type":0,"accounts":[{"id":3},{"id":7}]}'),
    ).toEqual({ type: 0, accounts: [3, 7] });
  });

  it("falls back to the default filters when accounts aren't a list", () => {
    vi.spyOn(console, "error").mockImplementation(() => {});

    expect(parseFilterConfig('{"type":0,"accounts":"oops"}')).toEqual({
      type: 1,
      accounts: [],
    });
  });
});

describe("mergeCardConfig", () => {
  const owned = ["a", "b"] as const;

  it("keeps stored keys this client does not own", () => {
    const merged = mergeCardConfig(
      '{"a":1,"android":{"x":true}}',
      '{"a":2,"b":3}',
      owned,
    );
    expect(JSON.parse(merged)).toEqual({ a: 2, b: 3, android: { x: true } });
  });

  it("drops owned keys that the new config no longer writes", () => {
    const merged = mergeCardConfig('{"a":1,"b":2,"keep":1}', '{"a":5}', owned);
    expect(JSON.parse(merged)).toEqual({ a: 5, keep: 1 });
  });

  it("without owned keys only overwrites the emitted ones", () => {
    const merged = mergeCardConfig('{"a":1,"b":2}', '{"a":5}');
    expect(JSON.parse(merged)).toEqual({ a: 5, b: 2 });
  });

  it("returns the new config when nothing valid is stored", () => {
    expect(mergeCardConfig(null, '{"a":1}', owned)).toBe('{"a":1}');
    expect(mergeCardConfig("not json", '{"a":1}', owned)).toBe('{"a":1}');
    expect(mergeCardConfig("[1]", '{"a":1}', owned)).toBe('{"a":1}');
  });

  it("BalanceHistory: legacy account is dropped once accounts is written", () => {
    const merged = mergeCardConfig(
      '{"account":{"id":1},"preset":"30D","extra":1}',
      '{"accounts":[{"id":1}],"preset":"30D","showFiltersAsBadge":false}',
      ["accounts", "account", "preset", "showFiltersAsBadge"],
    );
    expect(JSON.parse(merged)).toEqual({
      accounts: [{ id: 1 }],
      preset: "30D",
      showFiltersAsBadge: false,
      extra: 1,
    });
  });
});
