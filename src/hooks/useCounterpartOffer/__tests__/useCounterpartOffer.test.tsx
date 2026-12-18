import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { ReactNode } from "react";

import { NotificationProvider } from "@sito/dashboard-app";
import { TranslationProvider } from "@sito/dashboard";

const mocks = vi.hoisted(() => ({
  sellerCommonGet: vi.fn(),
  sellerInsert: vi.fn(),
  sellerUpdatePhoto: vi.fn(),
  providerCommonGet: vi.fn(),
  providerInsert: vi.fn(),
  providerUpdatePhoto: vi.fn(),
  providerUpdate: vi.fn(),
  providerGetById: vi.fn(),
  sellerSoftDelete: vi.fn(),
  providerSoftDelete: vi.fn(),
}));

vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key: string) => key,
    i18n: { exists: () => false },
  }),
}));

vi.mock("providers", () => ({
  useManager: () => ({
    PurchaseProviders: {
      commonGet: mocks.sellerCommonGet,
      insert: mocks.sellerInsert,
      updatePhoto: mocks.sellerUpdatePhoto,
      softDelete: mocks.sellerSoftDelete,
    },
    SubscriptionProviders: {
      commonGet: mocks.providerCommonGet,
      insert: mocks.providerInsert,
      updatePhoto: mocks.providerUpdatePhoto,
      update: mocks.providerUpdate,
      getById: mocks.providerGetById,
      softDelete: mocks.providerSoftDelete,
    },
  }),
}));

import { useCounterpartOffer } from "../useCounterpartOffer";
import { hasCounterpartWithName } from "../utils";

const seed = {
  id: 5,
  name: "OpenAI",
  photo: "https://x.test/o.png",
  file: null,
};

const setup = (target: "purchaseProvider" | "subscriptionProvider") => {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  const invalidate = vi.spyOn(queryClient, "invalidateQueries");
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>
      <TranslationProvider t={(key: string) => key} language="en">
        <NotificationProvider>{children}</NotificationProvider>
      </TranslationProvider>
    </QueryClientProvider>
  );
  return {
    invalidate,
    ...renderHook(() => useCounterpartOffer(target), { wrapper }),
  };
};

describe("hasCounterpartWithName", () => {
  it("matches case-insensitively and ignores spaces", () => {
    expect(hasCounterpartWithName([{ name: " openai " }], "OpenAI")).toBe(true);
  });

  it("ignores other users' public items", () => {
    expect(
      hasCounterpartWithName([{ name: "OpenAI", shared: true }], "OpenAI"),
    ).toBe(false);
  });

  it("is false when no name matches", () => {
    expect(hasCounterpartWithName([{ name: "Netflix" }], "OpenAI")).toBe(false);
  });
});

describe("useCounterpartOffer", () => {
  beforeEach(() => {
    Object.values(mocks).forEach((mock) => mock.mockReset());
    mocks.providerGetById.mockResolvedValue({
      name: "OpenAI",
      description: "Chat",
      website: "https://openai.com",
    });
  });

  it("asks for a seller after creating a provider when none exists", async () => {
    mocks.sellerCommonGet.mockResolvedValue([{ id: 1, name: "Netflix" }]);
    const { result } = setup("purchaseProvider");

    await act(() => result.current.offer(seed));

    expect(result.current.confirmDialog.open).toBe(true);
    expect(result.current.confirmDialog.title).toBe(
      "_pages:counterpartOffer.seller.title",
    );
  });

  it("skips the question when a seller with that name already exists", async () => {
    mocks.sellerCommonGet.mockResolvedValue([{ id: 1, name: "openai" }]);
    const { result } = setup("purchaseProvider");

    await act(() => result.current.offer(seed));

    expect(result.current.confirmDialog.open).toBe(false);
  });

  it("skips the question when the lookup fails", async () => {
    mocks.providerCommonGet.mockRejectedValue(new Error("boom"));
    const { result } = setup("subscriptionProvider");

    await act(() => result.current.offer(seed));

    expect(result.current.confirmDialog.open).toBe(false);
  });

  it("creates the seller copying name and photo on yes", async () => {
    mocks.sellerCommonGet.mockResolvedValue([]);
    mocks.sellerInsert.mockResolvedValue(7);
    const file = new File(["x"], "o.png", { type: "image/png" });
    const { result, invalidate } = setup("purchaseProvider");

    await act(() => result.current.offer({ ...seed, file }));
    act(() => result.current.confirmDialog.handleSubmit?.());

    await waitFor(() => expect(mocks.sellerUpdatePhoto).toHaveBeenCalled());
    expect(mocks.sellerInsert).toHaveBeenCalledWith({
      name: "OpenAI",
      photo: "https://x.test/o.png",
    });
    expect(mocks.sellerUpdatePhoto).toHaveBeenCalledWith(7, file);
    // the provider is linked to the new seller
    expect(mocks.providerUpdate).toHaveBeenCalledWith({
      id: 5,
      name: "OpenAI",
      description: "Chat",
      website: "https://openai.com",
      purchaseProviderId: 7,
    });
    await waitFor(() =>
      expect(invalidate).toHaveBeenCalledWith({
        queryKey: ["purchase-providers"],
      }),
    );
  });

  it("creates the provider on yes and invalidates its queries", async () => {
    mocks.providerCommonGet.mockResolvedValue([]);
    mocks.providerInsert.mockResolvedValue({ id: 4 });
    const { result, invalidate } = setup("subscriptionProvider");

    await act(() => result.current.offer(seed));
    act(() => result.current.confirmDialog.handleSubmit?.());

    await waitFor(() =>
      expect(invalidate).toHaveBeenCalledWith({
        queryKey: ["subscription-providers"],
      }),
    );
    expect(mocks.providerInsert).toHaveBeenCalledWith({
      name: "OpenAI",
      photo: "https://x.test/o.png",
      description: null,
      website: null,
      purchaseProviderId: 5,
    });
    expect(mocks.providerUpdatePhoto).not.toHaveBeenCalled();
  });

  it("creates nothing on no", async () => {
    mocks.sellerCommonGet.mockResolvedValue([]);
    const { result } = setup("purchaseProvider");

    await act(() => result.current.offer(seed));
    act(() => result.current.confirmDialog.handleClose?.());

    expect(result.current.confirmDialog.open).toBe(false);
    expect(mocks.sellerInsert).not.toHaveBeenCalled();
  });
});
