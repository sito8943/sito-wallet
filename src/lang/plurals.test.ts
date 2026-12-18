import i18next from "i18next";
import { beforeAll, describe, expect, it } from "vitest";

import enPages from "./en/_pages.json";
import esPages from "./es/_pages.json";

const PLURAL_KEYS = [
  "home.dashboard.subscriptionForecast.count",
  "home.dashboard.categoryAverage.periods",
  "common.actions.import.previewCount",
  "subscriptions.spend.charges",
  "goals.labels.daysLeft",
  "home.dashboard.monthFlow.monthsOption",
];

const instance = i18next.createInstance();

beforeAll(async () => {
  await instance.init({
    lng: "en",
    fallbackLng: false,
    ns: ["_pages"],
    defaultNS: "_pages",
    resources: { en: { _pages: enPages }, es: { _pages: esPages } },
  });
});

describe("plural keys", () => {
  it.each(PLURAL_KEYS)("%s has _one and _other in both languages", (key) => {
    for (const pages of [enPages, esPages]) {
      const parts = key.split(".");
      const last = parts.pop() as string;
      const parent = parts.reduce(
        (node, part) => (node as Record<string, unknown>)[part],
        pages as unknown,
      ) as Record<string, string>;

      expect(parent[`${last}_one`]).toBeTypeOf("string");
      expect(parent[`${last}_other`]).toBeTypeOf("string");
    }
  });

  it.each([
    ["en", 1, "1 renewal"],
    ["en", 3, "3 renewals"],
    ["es", 1, "1 renovación"],
    ["es", 0, "0 renovaciones"],
    ["es", 3, "3 renovaciones"],
  ])("%s %i -> %s", (lng, count, expected) => {
    expect(
      instance.t("home.dashboard.subscriptionForecast.count", { lng, count }),
    ).toBe(expected);
  });

  it("never leaves an '(s)' placeholder in a counted string", () => {
    const counted = (pages: unknown): string[] => {
      if (typeof pages === "string")
        return pages.includes("{{count}}") ? [pages] : [];
      if (pages && typeof pages === "object")
        return Object.values(pages).flatMap(counted);
      return [];
    };
    const leftovers = [enPages, esPages]
      .flatMap(counted)
      .filter((text) => /\(e?s\)|\(es\)/.test(text))
      // Old copy of a key that is not shown yet (no code reads it).
      .filter((text) => !text.includes("onboarding"));

    expect(leftovers).toEqual([]);
  });
});
