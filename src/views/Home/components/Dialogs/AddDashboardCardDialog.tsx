// @sito/dashboard
import { FormDialog } from "components/FormDialog";

// types
import type { AddDashboardDialogPropsType } from "../../types";

import { AddDashboardCardForm } from "./AddDashboardCardForm";

export function AddDashboardCardDialog(props: AddDashboardDialogPropsType) {
  return (
    <FormDialog mobileFullScreen {...props}>
      <AddDashboardCardForm {...props} />
    </FormDialog>
  );
}
