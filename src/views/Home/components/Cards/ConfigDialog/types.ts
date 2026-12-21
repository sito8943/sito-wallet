import type { ReactNode } from "react";
import type { Control, FieldValues, Path } from "react-hook-form";
import type { Option } from "@sito/dashboard";
import type { FormDialogPropsType } from "@sito/dashboard-app";

export type CardConfigFormDialogPropsType<TForm extends FieldValues> =
  FormDialogPropsType<TForm>;

export type CardFieldPropsType<TForm extends FieldValues> = {
  control?: Control<TForm>;
  name: Path<TForm>;
  label: ReactNode;
  helperText?: string;
};

export type CardToggleFieldPropsType<TForm extends FieldValues> =
  CardFieldPropsType<TForm> & {
    /** DOM id of the checkbox. */
    id: string;
  };

export type CardSelectFieldPropsType<TForm extends FieldValues> =
  CardFieldPropsType<TForm> & {
    options: Option[];
    required?: boolean;
    /** Value shown while the form value is still undefined. */
    fallbackValue?: string | number;
    /** Turns the raw `<select>` string into the stored value (default: as is). */
    parse?: (raw: string) => string | number;
    /** Runs after the form value changed (e.g. to reset dependent fields). */
    afterChange?: (value: string | number) => void;
  };
