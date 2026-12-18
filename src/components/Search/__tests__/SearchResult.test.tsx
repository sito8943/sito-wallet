import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";

const mockTrack = vi.fn();
vi.mock("providers", () => ({
  useTrackFeature: () => mockTrack,
}));

vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key: string, options?: { query?: string }) =>
      options?.query ? `${key}:${options.query}` : key,
  }),
}));

vi.mock("@sito/dashboard-app", () => ({
  IconButton: () => null,
}));

vi.mock("@sito/dashboard", () => ({
  classNames: (...classes: Array<string | false | null | undefined>) =>
    classes.filter(Boolean).join(" "),
}));

vi.mock("../PageResult", () => ({ default: () => null }));

import { SearchResult } from "../SearchResult";

const renderResult = (props = {}) =>
  render(
    <SearchResult
      items={[]}
      searching="rent"
      isLoading={false}
      onClose={vi.fn()}
      {...props}
    />,
  );

describe("SearchResult states", () => {
  beforeEach(() => mockTrack.mockReset());

  it("names the query and offers Clear when nothing matches", () => {
    const onClearSearch = vi.fn();
    renderResult({ onClearSearch });

    expect(screen.getByText("_pages:search.noResultFor:rent")).toBeVisible();
    fireEvent.click(
      screen.getByRole("button", { name: "_pages:search.clear" }),
    );

    expect(mockTrack).toHaveBeenCalledWith("search.clear");
    expect(onClearSearch).toHaveBeenCalledTimes(1);
  });

  it("shows the failure, not the empty copy, when the search fails", () => {
    renderResult({ isError: true });

    expect(screen.getByRole("alert")).toHaveTextContent("_pages:search.error");
    expect(screen.queryByText(/noResultFor/)).toBeNull();
  });

  it("shows a labelled skeleton, not the empty copy, while searching", () => {
    renderResult({ isLoading: true });

    expect(screen.getByRole("status")).toHaveTextContent(
      "_accessibility:loading.search",
    );
    expect(screen.queryByText(/noResultFor/)).toBeNull();
  });
});
