import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { ReactNode } from "react";

import { NotificationProvider } from "@sito/dashboard-app";
import { TranslationProvider } from "@sito/dashboard";

const mocks = vi.hoisted(() => ({
  sellerCommonGet: vi.fn(),
  sellerInsert: vi.fn(),
  sellerSoftDelete: vi.fn(),
  providerCommonGet: vi.fn(),
  providerInsert: vi.fn(),
  providerUpdate: vi.fn(),
  providerGetById: vi.fn(),
  providerSoftDelete: vi.fn(),
}));

vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key: string, opts?: { names?: string }) =>
      opts?.names ? `${key}:${opts.names}` : key,
    i18n: { exists: () => false },
  }),
}));

vi.mock("providers", () => ({
  useManager: () => ({
    PurchaseProviders: {
      commonGet: mocks.sellerCommonGet,
      insert: mocks.sellerInsert,
      updatePhoto: vi.fn(),
      softDelete: mocks.sellerSoftDelete,
    },
    SubscriptionProviders: {
      commonGet: mocks.providerCommonGet,
      insert: mocks.providerInsert,
      update: mocks.providerUpdate,
      getById: mocks.providerGetById,
      updatePhoto: vi.fn(),
      softDelete: mocks.providerSoftDelete,
    },
  }),
}));

import { ensureCounterpart } from "../counterpart";
import { useCounterpartAction } from "../useCounterpartAction";
import { getLinkedIds, useDeleteCounterpart } from "../useDeleteCounterpart";

const clients = () => ({
  seller: {
    commonGet: mocks.sellerCommonGet,
    insert: mocks.sellerInsert,
    updatePhoto: vi.fn(),
    softDelete: mocks.sellerSoftDelete,
  },
  provider: {
    commonGet: mocks.providerCommonGet,
    insert: mocks.providerInsert,
    update: mocks.providerUpdate,
    getById: mocks.providerGetById,
    updatePhoto: vi.fn(),
    softDelete: mocks.providerSoftDelete,
  },
  providerFilters: {},
});

const source = { id: 5, name: "OpenAI", photo: null, file: null };

const wrapper = ({ children }: { children: ReactNode }) => (
  <QueryClientProvider
    client={
      new QueryClient({
        defaultOptions: { queries: { retry: false } },
      })
    }
  >
    <TranslationProvider t={(key: string) => key} language="en">
      <NotificationProvider>{children}</NotificationProvider>
    </TranslationProvider>
  </QueryClientProvider>
);

beforeEach(() => {
  Object.values(mocks).forEach((mock) => mock.mockReset());
  mocks.providerGetById.mockImplementation(async (id: number) => ({
    id,
    name: id === 3 ? "OPENAI" : "OpenAI",
    description: "Chat",
    website: "https://openai.com",
  }));
});

describe("ensureCounterpart", () => {
  it("links the existing seller with the same name instead of duplicating", async () => {
    mocks.sellerCommonGet.mockResolvedValue([{ id: 9, name: "openai" }]);

    const result = await ensureCounterpart("seller", source, clients());

    expect(result).toEqual({ counterpartId: 9, created: false });
    expect(mocks.sellerInsert).not.toHaveBeenCalled();
    expect(mocks.providerUpdate).toHaveBeenCalledWith({
      id: 5,
      name: "OpenAI",
      description: "Chat",
      website: "https://openai.com",
      purchaseProviderId: 9,
    });
  });

  it("links the existing provider with the same name to the seller", async () => {
    mocks.providerCommonGet.mockResolvedValue([{ id: 3, name: "OPENAI" }]);

    const result = await ensureCounterpart("provider", source, clients());

    expect(result).toEqual({ counterpartId: 3, created: false });
    expect(mocks.providerInsert).not.toHaveBeenCalled();
    expect(mocks.providerUpdate).toHaveBeenCalledWith({
      id: 3,
      name: "OPENAI",
      description: "Chat",
      website: "https://openai.com",
      purchaseProviderId: 5,
    });
  });
});

describe("getLinkedIds", () => {
  const rows = [
    { id: 1, purchaseProviderId: 10, subscriptionProviderId: 20 },
    { id: 2, purchaseProviderId: 10 },
    { id: 3, purchaseProviderId: null },
  ];

  it("collects distinct linked ids of the deleted rows", () => {
    expect(getLinkedIds("provider", [1, 2, 3], rows)).toEqual([10]);
    expect(getLinkedIds("seller", 1, rows)).toEqual([20]);
  });

  it("is empty when nothing is linked", () => {
    expect(getLinkedIds("provider", 3, rows)).toEqual([]);
  });
});

describe("useDeleteCounterpart", () => {
  it("asks and deletes the still active linked seller on yes", async () => {
    mocks.sellerCommonGet.mockResolvedValue([{ id: 10, name: "OpenAI" }]);
    mocks.sellerSoftDelete.mockResolvedValue(1);
    const { result } = renderHook(() => useDeleteCounterpart("provider"), {
      wrapper,
    });

    act(() => result.current.remember(1, [{ id: 1, purchaseProviderId: 10 }]));
    await act(() => result.current.afterDelete());

    expect(result.current.confirmDialog.open).toBe(true);
    act(() => result.current.confirmDialog.handleSubmit?.());
    await waitFor(() =>
      expect(mocks.sellerSoftDelete).toHaveBeenCalledWith([10]),
    );
  });

  it("does not ask when the counterpart is already deleted", async () => {
    mocks.sellerCommonGet.mockResolvedValue([]);
    const { result } = renderHook(() => useDeleteCounterpart("provider"), {
      wrapper,
    });

    act(() => result.current.remember(1, [{ id: 1, purchaseProviderId: 10 }]));
    await act(() => result.current.afterDelete());

    expect(result.current.confirmDialog.open).toBe(false);
  });

  it("does not ask when the row has no link", async () => {
    const { result } = renderHook(() => useDeleteCounterpart("seller"), {
      wrapper,
    });

    act(() =>
      result.current.remember(1, [{ id: 1, subscriptionProviderId: null }]),
    );
    await act(() => result.current.afterDelete());

    expect(result.current.confirmDialog.open).toBe(false);
    expect(mocks.providerCommonGet).not.toHaveBeenCalled();
  });
});

describe("useCounterpartAction", () => {
  it("is hidden once the provider has a linked seller or is deleted", () => {
    const { result } = renderHook(() => useCounterpartAction("provider"), {
      wrapper,
    });
    const base = { id: 1, name: "OpenAI" };

    expect(result.current.action({ ...base }).hidden).toBe(false);
    expect(
      result.current.action({ ...base, purchaseProviderId: 4 }).hidden,
    ).toBe(true);
    expect(
      result.current.action({ ...base, deletedAt: new Date() }).hidden,
    ).toBe(true);
  });

  it("links the existing seller on click", async () => {
    mocks.sellerCommonGet.mockResolvedValue([{ id: 9, name: "OpenAI" }]);
    const { result } = renderHook(() => useCounterpartAction("provider"), {
      wrapper,
    });

    act(() => result.current.action({ id: 1, name: "OpenAI" }).onClick?.());

    await waitFor(() =>
      expect(mocks.providerUpdate).toHaveBeenCalledWith({
        id: 1,
        name: "OpenAI",
        description: "Chat",
        website: "https://openai.com",
        purchaseProviderId: 9,
      }),
    );
    expect(mocks.sellerInsert).not.toHaveBeenCalled();
  });
});
