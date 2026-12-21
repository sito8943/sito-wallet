import type { FieldValues } from "react-hook-form";
import type { FormDialogPropsType } from "@sito/dashboard-app";

export type GuardedFormDialogPropsType<TForm extends FieldValues> =
  FormDialogPropsType<TForm> &
    Required<Pick<FormDialogPropsType<TForm>, "control">>;
