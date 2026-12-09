import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderHook } from "@testing-library/react";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ insert: vi.fn() }));

vi.mock("providers", () => ({
  useManager: () => ({ PurchaseProviders: { insert: mocks.insert } }),
}));

import { useCreateLinkedSeller } from "../hooks/useCreateLinkedSeller";

const setup = () => {
  const queryClient = new QueryClient();
  const invalidate = vi.spyOn(queryClient, "invalidateQueries");
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
  const { result } = renderHook(() => useCreateLinkedSeller(), { wrapper });
  return { create: result.current, invalidate };
};

describe("useCreateLinkedSeller", () => {
  beforeEach(() => mocks.insert.mockReset());

  it("creates the seller by name, returns its id and refreshes sellers", async () => {
    mocks.insert.mockResolvedValue({ id: 42 });
    const { create, invalidate } = setup();

    await expect(create("Acme")).resolves.toBe(42);
    expect(mocks.insert).toHaveBeenCalledWith({ name: "Acme" });
    expect(invalidate).toHaveBeenCalled();
  });

  it("fails when the backend returns no id", async () => {
    mocks.insert.mockResolvedValue({});
    const { create } = setup();
    await expect(create("Acme")).rejects.toThrow(
      "purchaseProvider.idNotReturned",
    );
  });
});
