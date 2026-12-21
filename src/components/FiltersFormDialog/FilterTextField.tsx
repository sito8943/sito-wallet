import { Controller } from "react-hook-form";
import type { FieldValues } from "react-hook-form";

// @sito/dashboard
import { TextInput } from "@sito/dashboard";

// types
import type { FilterTextFieldPropsType } from "./types";

/** Text, number or date filter input (an unset value shows as empty). */
export const FilterTextField = <TForm extends FieldValues>({
  control,
  name,
  id,
  label,
  placeholder,
  type,
  step,
}: FilterTextFieldPropsType<TForm>) => (
  <Controller
    control={control}
    name={name}
    render={({ field: { value, onChange, ...rest } }) => (
      <TextInput
        id={id}
        type={type}
        step={step}
        label={label}
        placeholder={placeholder}
        value={value ?? ""}
        onChange={(event) => onChange(event.target.value)}
        {...rest}
      />
    )}
  />
);
