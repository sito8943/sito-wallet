import { Controller } from "react-hook-form";
import type { FieldValues } from "react-hook-form";

// @sito/dashboard
import { SelectInput } from "@sito/dashboard";

// types
import type { CardSelectFieldPropsType } from "./types";

/** Single-choice form field rendered as a card-dialog select. */
export const CardSelectField = <TForm extends FieldValues>({
  control,
  name,
  label,
  helperText,
  options,
  required,
  fallbackValue,
  parse,
  afterChange,
}: CardSelectFieldPropsType<TForm>) => (
  <Controller
    control={control}
    name={name}
    render={({ field: { value, onChange, ...rest } }) => (
      <SelectInput
        required={required}
        options={options}
        value={value ?? fallbackValue}
        onChange={(e) => {
          const next = parse ? parse(e.target.value) : e.target.value;
          onChange(next);
          afterChange?.(next);
        }}
        label={label}
        helperText={helperText}
        inputClassName="dashboard-card-select-input"
        {...rest}
      />
    )}
  />
);
