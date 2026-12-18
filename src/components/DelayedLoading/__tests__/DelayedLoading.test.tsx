import { describe, expect, it, vi, afterEach } from "vitest";
import { act, render, screen } from "@testing-library/react";

vi.mock("@sito/dashboard-app", () => ({
  Loading: () => <div data-testid="loading" />,
}));

import { DelayedLoading } from "../DelayedLoading";

describe("DelayedLoading", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("shows nothing before 500 ms and the spinner at 500 ms", () => {
    vi.useFakeTimers();
    render(<DelayedLoading />);
    expect(screen.queryByTestId("loading")).toBeNull();

    act(() => {
      vi.advanceTimersByTime(499);
    });
    expect(screen.queryByTestId("loading")).toBeNull();

    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(screen.getByTestId("loading")).toBeInTheDocument();
  });

  it("never shows the spinner when unmounted before the delay", () => {
    vi.useFakeTimers();
    const { unmount } = render(<DelayedLoading />);
    act(() => {
      vi.advanceTimersByTime(100);
    });
    unmount();
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(screen.queryByTestId("loading")).toBeNull();
  });
});
