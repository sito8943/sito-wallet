import type { FieldValues } from "react-hook-form";

import type {
  ConfirmationDialogPropsType,
  FormDialogPropsType,
} from "@sito/dashboard-app";

import type {
  AddPurchaseProviderDto,
  CommonPurchaseProviderDto,
  PhotoFormValues,
  UpdatePurchaseProviderDto,
} from "lib";

export interface PurchaseProviderFormType extends FieldValues, PhotoFormValues {
  id: number;
  name: string;
}

export type PurchaseProviderFormPropsType =
  FormDialogPropsType<PurchaseProviderFormType>;

export type AddPurchaseProviderDialogPropsType =
  FormDialogPropsType<PurchaseProviderFormType> & {
    /** Offer to create the matching provider after a create. */
    counterpartConfirm?: ConfirmationDialogPropsType;
  };

export type EditPurchaseProviderDialogPropsType =
  FormDialogPropsType<PurchaseProviderFormType>;

export interface CreatePurchaseProviderMutationDto {
  payload: AddPurchaseProviderDto;
  file: File | null;
}

export interface UpdatePurchaseProviderMutationDto {
  payload: UpdatePurchaseProviderDto;
  file: File | null;
}

export interface UseAddPurchaseProviderDialogOptions {
  /** Called with the created provider, e.g. to select it in a picker. */
  onCreated?: (provider: CommonPurchaseProviderDto) => void | Promise<void>;
}
