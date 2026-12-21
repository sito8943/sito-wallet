import type { FieldValues } from "react-hook-form";

// components
import { FormDialog } from "components/FormDialog";

// types
import type { FiltersFormDialogPropsType } from "./types";

/**
 * Guarded `FormDialog` with the "clear filters" extra action. Filter dialogs
 * supply their fields as children.
 */
export const FiltersFormDialog = <TForm extends FieldValues>({
  handleClear,
  clearLabel,
  ...props
}: FiltersFormDialogPropsType<TForm>) => (
  <FormDialog<TForm>
    {...props}
    extraActions={[
      {
        id: "clear",
        type: "button",
        variant: "outlined",
        onClick: handleClear,
        children: clearLabel,
      },
    ]}
  />
);
