import { describe, it, expect, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { useForm } from "react-hook-form";
import type { ReactNode } from "react";

vi.mock("react-i18next", () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

vi.mock("lib", () => ({
  Tables: { Accounts: "accounts", Transactions: "transactions" },
}));

vi.mock("@sito/dashboard-app", () => ({
  FormDialog: ({
    title,
    children,
  }: {
    title: string;
    children?: ReactNode;
  }) => (
    <section>
      <h1>{title}</h1>
      {children}
    </section>
  ),
  ConfirmationDialog: () => null,
}));

vi.mock("@sito/dashboard", () => ({
  AutocompleteInput: ({
    label,
    options,
    onChange,
  }: {
    label: string;
    options: { id: string | number; name?: string; value?: string }[];
    onChange: (value: unknown) => void;
  }) => (
    <div>
      <span>{label}</span>
      {options.map((o) => (
        <button key={o.id} onClick={() => onChange([o])}>
          {o.name ?? o.value}
        </button>
      ))}
    </div>
  ),
  CheckInput: ({
    id,
    label,
    checked,
    onChange,
  }: {
    id: string;
    label: string;
    checked: boolean;
    onChange: (e: { currentTarget: { checked: boolean } }) => void;
  }) => (
    <label htmlFor={id}>
      {label}
      <input
        id={id}
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange({ currentTarget: e.currentTarget })}
      />
    </label>
  ),
  SelectInput: ({
    label,
    value,
    options,
    onChange,
  }: {
    label: string;
    value: string | number;
    options: { id: string | number; value: string }[];
    onChange: (e: { target: { value: string } }) => void;
  }) => (
    <label>
      {label}
      <select
        value={value}
        onChange={(e) => onChange({ target: { value: e.target.value } })}
      >
        {options.map((o) => (
          <option key={o.id} value={o.id}>
            {o.value}
          </option>
        ))}
      </select>
    </label>
  ),
}));

import { CardCategoriesField } from "../CardCategoriesField";
import { CardConfigFormDialog } from "../CardConfigFormDialog";
import { CardSelectField } from "../CardSelectField";
import { CardToggleField } from "../CardToggleField";

type FormType = {
  flag: boolean;
  count: number;
  kind: string;
  categories: { id: number; name: string }[];
};

const OPTIONS = [
  { id: 1, value: "one" },
  { id: 2, value: "two" },
];

const Harness = ({ afterChange }: { afterChange?: (v: unknown) => void }) => {
  const form = useForm<FormType>({
    defaultValues: { flag: false, count: 1, kind: "a", categories: [] },
  });
  const values = form.watch();
  return (
    <>
      <CardConfigFormDialog<FormType>
        title="Config"
        control={form.control}
        open
        handleClose={() => {}}
        handleSubmit={() => {}}
      >
        <CardToggleField
          control={form.control}
          name="flag"
          id="flag"
          label="Flag"
        />
        <CardSelectField
          control={form.control}
          name="count"
          label="Count"
          options={OPTIONS}
          parse={Number}
          afterChange={afterChange}
        />
      </CardConfigFormDialog>
      <output data-testid="values">{JSON.stringify(values)}</output>
    </>
  );
};

describe("card config dialog shell and fields", () => {
  it("renders the title and the fields as children", () => {
    render(<Harness />);
    expect(screen.getByText("Config")).toBeTruthy();
    expect(screen.getByLabelText("Flag")).toBeTruthy();
    expect(screen.getByLabelText("Count")).toBeTruthy();
  });

  it("writes the toggle as a boolean", () => {
    render(<Harness />);
    fireEvent.click(screen.getByLabelText("Flag"));
    expect(screen.getByTestId("values").textContent).toContain('"flag":true');
  });

  it("parses the select value and reports the change", () => {
    const afterChange = vi.fn();
    render(<Harness afterChange={afterChange} />);
    fireEvent.change(screen.getByLabelText("Count"), {
      target: { value: "2" },
    });
    expect(screen.getByTestId("values").textContent).toContain('"count":2');
    expect(afterChange).toHaveBeenCalledWith(2);
  });

  it("lists categories and reports the picked ones", () => {
    const afterChange = vi.fn();
    const Cats = () => {
      const form = useForm<FormType>({ defaultValues: { categories: [] } });
      return (
        <CardCategoriesField
          control={form.control}
          name="categories"
          label="Categories"
          placeholder="Pick"
          options={[{ id: 7, name: "Food" } as never]}
          afterChange={afterChange}
        />
      );
    };
    render(<Cats />);
    fireEvent.click(screen.getByText("Food"));
    expect(afterChange).toHaveBeenCalledWith([{ id: 7, name: "Food" }]);
  });
});
