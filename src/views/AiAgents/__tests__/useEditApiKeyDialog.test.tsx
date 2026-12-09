import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

const { mockOpenDialog, mockList } = vi.hoisted(() => ({
  mockOpenDialog: vi.fn(),
  mockList: vi.fn(),
}));

vi.mock("react-i18next", () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

vi.mock("@sito/dashboard-app", () => ({
  usePutDialog: () => ({ openDialog: mockOpenDialog }),
}));

vi.mock("lib", async () => ({
  ...(await import("../../../lib/mcp")),
}));

vi.mock("providers", () => ({
  useManager: () => ({ ApiKeys: { list: mockList } }),
}));

vi.mock("hooks", () => ({
  ApiKeysQueryKeys: { all: () => ({ queryKey: ["api-keys"] }) },
  useMutationErrorHandler: () => vi.fn(),
}));

import { useEditApiKeyDialog } from "../hooks/useEditApiKeyDialog";
import type { ApiKeyDto } from "lib";

describe("useEditApiKeyDialog", () => {
  it("seeds the dialog with the row's key instead of refetching the list", () => {
    const apiKey = {
      id: 7,
      name: "Laptop",
      prefix: "swal_Ab12Cd",
      createdAt: "2026-11-01T10:00:00Z",
      lastUsedAt: null,
    } as unknown as ApiKeyDto;

    const { result } = renderHook(() => useEditApiKeyDialog());
    result.current.openForKey(apiKey);

    expect(mockOpenDialog).toHaveBeenCalledWith({ id: 7, entity: apiKey });
    expect(mockList).not.toHaveBeenCalled();
  });
});
