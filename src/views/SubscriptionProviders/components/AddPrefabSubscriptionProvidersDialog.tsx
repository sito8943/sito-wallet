// @sito/dashboard-app
import { FormDialog } from "components/FormDialog";

// types
import type { AddPrefabSubscriptionProvidersDialogPropsType } from "../types";

// components
import { PrefabSubscriptionProvidersForm } from "./PrefabSubscriptionProvidersForm";

export function AddPrefabSubscriptionProvidersDialog(
  props: AddPrefabSubscriptionProvidersDialogPropsType,
) {
  return (
    <FormDialog {...props}>
      <PrefabSubscriptionProvidersForm {...props} />
    </FormDialog>
  );
}
