import type { SubscriptionProviderDto } from "lib";
import { photoToFormValues, resolvePhotoPayload } from "lib";

import type {
  CreateSubscriptionProviderMutationDto,
  SubscriptionProviderFormType,
  UpdateSubscriptionProviderMutationDto,
} from "./types";

const toPendingSellerName = (form: SubscriptionProviderFormType) =>
  form.purchaseProviderName?.trim() || null;

const toNullableValue = (value: string): string | null => {
  const parsedValue = value.trim();
  return parsedValue.length ? parsedValue : null;
};

export const subscriptionProviderDtoToForm = (
  dto: SubscriptionProviderDto,
): SubscriptionProviderFormType => ({
  id: dto.id,
  name: dto.name,
  description: dto.description ?? "",
  website: dto.website ?? "",
  purchaseProviderId: dto.purchaseProviderId ?? null,
  purchaseProviderName: null,
  ...photoToFormValues(dto.photo),
});

export const subscriptionProviderFormToCreateDto = (
  form: SubscriptionProviderFormType,
): CreateSubscriptionProviderMutationDto => {
  return {
    payload: {
      name: form.name.trim(),
      description: toNullableValue(form.description),
      website: toNullableValue(form.website),
      photo: resolvePhotoPayload(form),
      ...(form.purchaseProviderId && !toPendingSellerName(form)
        ? { purchaseProviderId: form.purchaseProviderId }
        : {}),
    },
    file: form.file ?? null,
    newSellerName: toPendingSellerName(form),
  };
};

export const subscriptionProviderFormToUpdateDto = (
  form: SubscriptionProviderFormType,
): UpdateSubscriptionProviderMutationDto => {
  const newSellerName = toPendingSellerName(form);
  return {
    payload: {
      id: form.id,
      ...subscriptionProviderFormToCreateDto(form).payload,
      // 0 clears the link; absent keeps it. A pending new seller is linked
      // after it is created, so it must not be sent as 0.
      ...(newSellerName
        ? {}
        : { purchaseProviderId: form.purchaseProviderId ?? 0 }),
    },
    file: form.file ?? null,
    newSellerName,
    removePhoto: !!form.removePhoto,
  };
};

export const emptyAddSubscriptionProviderForm: Omit<
  SubscriptionProviderFormType,
  "id"
> = {
  name: "",
  description: "",
  website: "",
  purchaseProviderId: null,
  purchaseProviderName: null,
  ...photoToFormValues(),
  enabled: true,
};

export const emptySubscriptionProviderForm: SubscriptionProviderFormType = {
  id: 0,
  name: "",
  description: "",
  website: "",
  purchaseProviderId: null,
  purchaseProviderName: null,
  ...photoToFormValues(),
  enabled: true,
};

export const getProviderId = (value: unknown): number | null => {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "object" && value !== null) {
    const maybeValue = value as { id?: unknown };
    const parsedId = Number(maybeValue.id);
    if (Number.isFinite(parsedId)) return parsedId;
  }
  return null;
};
