import type { Control, FieldValues, Path } from "react-hook-form";
import type { FormDialogPropsType } from "@sito/dashboard-app";
import type { Option } from "@sito/dashboard";

export type FiltersFormDialogPropsType<TForm extends FieldValues> =
  FormDialogPropsType<TForm> & {
    /** Resets every filter. */
    handleClear: () => void;
    /** Text of the "clear" button. */
    clearLabel: string;
  };

export type FilterFieldPropsType<TForm extends FieldValues> = {
  control?: Control<TForm>;
  name: Path<TForm>;
  id: string;
  label: string;
};

export type FilterTextFieldPropsType<TForm extends FieldValues> =
  FilterFieldPropsType<TForm> & {
    placeholder?: string;
    type?: "text" | "number" | "date";
    step?: string;
  };

export type FilterSelectFieldPropsType<TForm extends FieldValues> =
  FilterFieldPropsType<TForm> & {
    options: Option[];
    /** Value shown while the form value is undefined (default: empty). */
    fallbackValue?: string | number;
    /** Turns the raw `<select>` string into the stored value (default: as is). */
    parse?: (raw: string) => string | number;
  };

export type FilterDateRangePropsType<TForm extends FieldValues> = {
  control?: Control<TForm>;
  startName: Path<TForm>;
  endName: Path<TForm>;
  startId: string;
  endId: string;
  /** Class of the two-column grid wrapping the dates. */
  gridClassName: string;
};
