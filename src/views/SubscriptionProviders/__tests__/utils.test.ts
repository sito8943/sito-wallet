import { describe, expect, it } from "vitest";

import {
  emptySubscriptionProviderForm,
  subscriptionProviderDtoToForm,
  subscriptionProviderFormToCreateDto,
  subscriptionProviderFormToUpdateDto,
} from "../utils";

const form = { ...emptySubscriptionProviderForm, id: 2, name: "OpenAI" };

describe("subscription provider seller link", () => {
  it("reads the linked seller into the form", () => {
    expect(
      subscriptionProviderDtoToForm({
        id: 2,
        name: "OpenAI",
        purchaseProviderId: 7,
      } as never).purchaseProviderId,
    ).toBe(7);
  });

  it("omits the link on create when none is picked", () => {
    expect(
      subscriptionProviderFormToCreateDto(form).payload,
    ).not.toHaveProperty("purchaseProviderId");
    expect(
      subscriptionProviderFormToCreateDto({ ...form, purchaseProviderId: 7 })
        .payload.purchaseProviderId,
    ).toBe(7);
  });

  it("sends 0 on update to clear the link and the id to set it", () => {
    expect(
      subscriptionProviderFormToUpdateDto(form).payload.purchaseProviderId,
    ).toBe(0);
    expect(
      subscriptionProviderFormToUpdateDto({ ...form, purchaseProviderId: 7 })
        .payload.purchaseProviderId,
    ).toBe(7);
  });
});
