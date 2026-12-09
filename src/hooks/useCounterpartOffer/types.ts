/** Entity the offer would create. */
export type CounterpartTarget = "purchaseProvider" | "subscriptionProvider";

/** What the two entities share: everything the user entered on create. */
export interface CounterpartSeed {
  name: string;
  /** External photo URL typed by the user, if any. */
  photo: string | null;
  /** Photo file picked by the user, uploaded to the counterpart too. */
  file: File | null;
}

export interface CounterpartCandidate {
  name: string;
  shared?: boolean;
}
