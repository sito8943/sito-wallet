import { Controller } from "react-hook-form";
import type { FieldValues } from "react-hook-form";

// @sito/dashboard
import { CheckInput } from "@sito/dashboard";

// types
import type { CardToggleFieldPropsType } from "./types";

/** Boolean form field rendered as a card-dialog checkbox. */
export const CardToggleField = <TForm extends FieldValues>({
  control,
  name,
  id,
  label,
}: CardToggleFieldPropsType<TForm>) => (
  <Controller
    control={control}
    name={name}
    render={({ field: { value, onChange, ...rest } }) => (
      <CheckInput
        {...rest}
        id={id}
        checked={!!value}
        label={label}
        inputClassName="dashboard-card-toggle-input"
        containerClassName="dashboard-card-toggle"
        onChange={(event) => onChange(event.currentTarget.checked)}
      />
    )}
  />
);
