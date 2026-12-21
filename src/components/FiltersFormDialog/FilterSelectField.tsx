import { Controller } from "react-hook-form";
import type { FieldValues } from "react-hook-form";

// @sito/dashboard
import { SelectInput } from "@sito/dashboard";

// types
import type { FilterSelectFieldPropsType } from "./types";

/** Single-choice filter select (an unset value shows `fallbackValue`). */
export const FilterSelectField = <TForm extends FieldValues>({
  control,
  name,
  id,
  label,
  options,
  fallbackValue = "",
  parse,
}: FilterSelectFieldPropsType<TForm>) => (
  <Controller
    control={control}
    name={name}
    render={({ field: { value, onChange, ...rest } }) => (
      <SelectInput
        id={id}
        label={label}
        value={value ?? fallbackValue}
        onChange={(event) =>
          onChange(parse ? parse(event.target.value) : event.target.value)
        }
        options={options}
        {...rest}
      />
    )}
  />
);
