import type { FieldValues } from "react-hook-form";

import type {
  ConfirmationDialogPropsType,
  FormDialogPropsType,
} from "@sito/dashboard-app";
import type { ActionType } from "@sito/dashboard";

import type {
  PhotoFormValues,
  AddSubscriptionProviderDto,
  CommonSubscriptionProviderDto,
  SubscriptionProviderDto,
  UpdateSubscriptionProviderDto,
} from "lib";

export interface UseAddSubscriptionProviderDialogOptions {
  onCreated?: (provider: CommonSubscriptionProviderDto) => void | Promise<void>;
}

export interface SubscriptionProviderCardPropsType extends SubscriptionProviderDto {
  actions: ActionType<SubscriptionProviderDto>[];
  onClick: (id: number) => void;
  selectionMode?: boolean;
  selected?: boolean;
  onSelect?: (id: number) => void;
  onLongPress?: (id: number) => void;
  swipeDeleteOpen?: boolean;
  onSwipeDelete?: () => void;
}

export interface SubscriptionProviderFormType
  extends FieldValues, PhotoFormValues {
  id: number;
  name: string;
  description: string;
  website: string;
  /** Linked seller; null for none. */
  purchaseProviderId: number | null;
  /** Name of a seller typed in the picker that doesn't exist yet. */
  purchaseProviderName?: string | null;
}

export type SubscriptionProviderFormPropsType =
  FormDialogPropsType<SubscriptionProviderFormType>;

export type AddSubscriptionProviderDialogPropsType =
  FormDialogPropsType<SubscriptionProviderFormType> & {
    /** Offer to create the matching seller after a create. */
    counterpartConfirm?: ConfirmationDialogPropsType;
  };

export type EditSubscriptionProviderDialogPropsType =
  FormDialogPropsType<SubscriptionProviderFormType>;

export interface CreateSubscriptionProviderMutationDto {
  payload: AddSubscriptionProviderDto;
  file: File | null;
  /** Seller to create first and link; null when none is pending. */
  newSellerName: string | null;
}

export interface UpdateSubscriptionProviderMutationDto {
  payload: UpdateSubscriptionProviderDto;
  file: File | null;
  /** Seller to create first and link; null when none is pending. */
  newSellerName: string | null;
  removePhoto: boolean;
}

export interface PrefabSubscriptionProvidersFormType extends FieldValues {
  keys: string[];
}

export interface PrefabSubscriptionProvidersPayload {
  items: AddSubscriptionProviderDto[];
  keys: string[];
}

export type AddPrefabSubscriptionProvidersDialogPropsType =
  FormDialogPropsType<PrefabSubscriptionProvidersFormType>;
