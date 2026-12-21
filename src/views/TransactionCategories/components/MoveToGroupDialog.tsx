// components
import { FormDialog } from "components/FormDialog";

// types
import type { MoveToGroupDialogPropsType } from "../types";

// components
import { MoveToGroupForm } from "./MoveToGroupForm";

export function MoveToGroupDialog(props: MoveToGroupDialogPropsType) {
  return (
    <FormDialog {...props}>
      <MoveToGroupForm {...props} />
    </FormDialog>
  );
}
