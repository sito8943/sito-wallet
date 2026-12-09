import { isExternalPhoto } from "lib";

import type { CounterpartCandidate, CounterpartSeed } from "./types";
import { hasCounterpartWithName } from "./utils";

/** The slice of the seller client the link logic needs. */
export interface SellerClientLike {
  commonGet(
    filters: object,
  ): Promise<(CounterpartCandidate & { id: number })[]>;
  softDelete(ids: number[]): Promise<unknown>;
  insert: (dto: { name: string; photo?: string | null }) => Promise<unknown>;
  updatePhoto: (id: number, file: File) => Promise<unknown>;
}

/** The slice of the subscription provider client the link logic needs. */
export interface ProviderClientLike {
  commonGet(
    filters: object,
  ): Promise<(CounterpartCandidate & { id: number })[]>;
  softDelete(ids: number[]): Promise<unknown>;
  insert: (dto: {
    name: string;
    photo?: string | null;
    description?: string | null;
    website?: string | null;
    purchaseProviderId?: number | null;
  }) => Promise<unknown>;
  getById(id: number): Promise<{
    name: string;
    description?: string | null;
    website?: string | null;
  }>;
  update: (dto: {
    id: number;
    name: string;
    description?: string | null;
    website?: string | null;
    purchaseProviderId?: number | null;
  }) => Promise<unknown>;
  updatePhoto: (id: number, file: File) => Promise<unknown>;
}

export interface CounterpartClients {
  seller: SellerClientLike;
  provider: ProviderClientLike;
  /** Filters for the provider `/common` lookup (non deleted, enabled or not). */
  providerFilters: object;
}

export interface CounterpartSource extends CounterpartSeed {
  /** Id of the entity the user just created (or is linking from). */
  id: number;
}

export interface EnsureCounterpartResult {
  /** Id of the counterpart that ended up linked. */
  counterpartId: number;
  /** False when an existing one with the same name was linked instead. */
  created: boolean;
}

export const getCreatedId = (value: unknown): number | null => {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "object" && value !== null) {
    const id = Number((value as { id?: unknown }).id);
    if (Number.isFinite(id)) return id;
  }
  return null;
};

/**
 * A stored (non external) photo can't be sent as a URL: download it so it can
 * be uploaded to the counterpart. Null when there is nothing to copy.
 */
export const loadPhotoFile = async (
  photo: string | null | undefined,
): Promise<File | null> => {
  const value = photo?.trim();
  if (!value || isExternalPhoto(value)) return null;
  try {
    const response = await fetch(value);
    if (!response.ok) return null;
    const blob = await response.blob();
    return new File([blob], "photo", { type: blob.type });
  } catch {
    return null;
  }
};

const findByName = (
  items: (CounterpartCandidate & { id: number })[],
  name: string,
) =>
  hasCounterpartWithName(items, name)
    ? items.find(
        (item) =>
          !item.shared &&
          item.name.trim().toLowerCase() === name.trim().toLowerCase(),
      )
    : undefined;

/**
 * Sets a provider's seller link. The backend update overwrites description
 * and website with whatever is sent, so the current values go through.
 */
export async function setProviderLink(
  provider: ProviderClientLike,
  id: number,
  purchaseProviderId: number,
): Promise<void> {
  const current = await provider.getById(id);
  await provider.update({
    id,
    name: current.name,
    description: current.description ?? null,
    website: current.website ?? null,
    purchaseProviderId,
  });
}

/**
 * Makes sure the counterpart of `source` exists and is linked to it.
 * - `"seller"`: source is a subscription provider; creates the seller (or
 *   reuses one with the same name) and sets the provider's link.
 * - `"provider"`: source is a seller; creates the provider already linked to
 *   it (or links the existing one with the same name).
 */
export async function ensureCounterpart(
  target: "seller" | "provider",
  source: CounterpartSource,
  clients: CounterpartClients,
): Promise<EnsureCounterpartResult> {
  const photo = source.photo ?? null;
  const file = source.file ?? (await loadPhotoFile(photo));
  const urlPhoto = photo && isExternalPhoto(photo) ? photo : null;

  if (target === "seller") {
    const existing = findByName(
      await clients.seller.commonGet({}),
      source.name,
    );
    let sellerId = existing?.id ?? null;
    if (sellerId === null) {
      sellerId = getCreatedId(
        await clients.seller.insert({ name: source.name, photo: urlPhoto }),
      );
      if (sellerId === null) throw new Error("purchaseProvider.idNotReturned");
      if (file) await clients.seller.updatePhoto(sellerId, file);
    }
    await setProviderLink(clients.provider, source.id, sellerId);
    return { counterpartId: sellerId, created: !existing };
  }

  const existing = findByName(
    await clients.provider.commonGet(clients.providerFilters),
    source.name,
  );
  if (existing) {
    await setProviderLink(clients.provider, existing.id, source.id);
    return { counterpartId: existing.id, created: false };
  }
  const providerId = getCreatedId(
    await clients.provider.insert({
      name: source.name,
      photo: urlPhoto,
      description: null,
      website: null,
      purchaseProviderId: source.id,
    }),
  );
  if (providerId === null)
    throw new Error("subscriptionProvider.idNotReturned");
  if (file) await clients.provider.updatePhoto(providerId, file);
  return { counterpartId: providerId, created: true };
}
