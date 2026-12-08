import { StrictMode, type ReactNode } from "react";
import { act, renderHook, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mockDefault = vi.fn();
let mockUserId: number | undefined = 1;

vi.mock("hooks", () => ({
  DashboardsQueryKeys: {
    all: () => ({ queryKey: ["dashboards"] }),
    list: () => ({ queryKey: ["dashboards", "list"] }),
  },
}));

vi.mock("providers", () => ({
  useManager: () => ({ Dashboard: { default: mockDefault } }),
}));

vi.mock("@sito/dashboard-app", () => ({
  useAuth: () => ({ account: mockUserId ? { id: mockUserId } : undefined }),
}));

import {
  resetAutoDefaultGuard,
  useDefaultDashboard,
} from "../useDefaultDashboard";

const wrapper = ({ children }: { children: ReactNode }) => (
  <StrictMode>
    <QueryClientProvider client={new QueryClient()}>
      {children}
    </QueryClientProvider>
  </StrictMode>
);

describe("useDefaultDashboard", () => {
  beforeEach(() => {
    mockDefault.mockReset().mockResolvedValue([]);
    mockUserId = 1;
    resetAutoDefaultGuard();
  });

  it("calls default() once when the list is empty, even across re-renders and StrictMode", async () => {
    const { rerender } = renderHook(
      (props: { isEmpty: boolean }) => useDefaultDashboard(props),
      { wrapper, initialProps: { isEmpty: true } },
    );
    rerender({ isEmpty: true });
    rerender({ isEmpty: false });
    rerender({ isEmpty: true });

    await waitFor(() => expect(mockDefault).toHaveBeenCalledTimes(1));
    expect(mockDefault).toHaveBeenCalledWith(false);
  });

  it("does nothing while the list is not empty or the user is signed out", () => {
    renderHook(() => useDefaultDashboard({ isEmpty: false }), { wrapper });
    mockUserId = undefined;
    renderHook(() => useDefaultDashboard({ isEmpty: true }), { wrapper });
    expect(mockDefault).not.toHaveBeenCalled();
  });

  it("does nothing while offline", () => {
    const spy = vi.spyOn(navigator, "onLine", "get").mockReturnValue(false);
    renderHook(() => useDefaultDashboard({ isEmpty: true }), { wrapper });
    expect(mockDefault).not.toHaveBeenCalled();
    spy.mockRestore();
  });

  it("applyDefault sends force=true", async () => {
    const { result } = renderHook(
      () => useDefaultDashboard({ isEmpty: false }),
      { wrapper },
    );
    await act(async () => {
      await result.current.applyDefault();
    });
    expect(mockDefault).toHaveBeenCalledWith(true);
  });
});
