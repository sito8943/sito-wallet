import type { FieldValues } from "react-hook-form";

// components
import { FormDialog } from "components/FormDialog";

// types
import type { CardConfigFormDialogPropsType } from "./types";

import "../styles.css";

/**
 * Shell shared by every dashboard card config dialog: the guarded
 * `FormDialog` (confirms before discarding unsaved changes) plus the card
 * dialog styles. The card supplies its title and fields as children.
 */
export const CardConfigFormDialog = <TForm extends FieldValues>(
  props: CardConfigFormDialogPropsType<TForm>,
) => <FormDialog<TForm> {...props} />;
