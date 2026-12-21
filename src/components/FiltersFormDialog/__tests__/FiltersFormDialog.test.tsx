import { describe, it, expect, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { useForm } from "react-hook-form";
import type { ReactNode } from "react";

vi.mock("react-i18next", () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

vi.mock("components/FormDialog", () => ({
  FormDialog: ({
    extraActions,
    children,
  }: {
    extraActions?: { id: string; onClick: () => void; children: ReactNode }[];
    children?: ReactNode;
  }) => (
    <section>
      {extraActions?.map((action) => (
        <button key={action.id} onClick={action.onClick}>
          {action.children}
        </button>
      ))}
      {children}
    </section>
  ),
}));

vi.mock("@sito/dashboard", () => ({
  TextInput: ({
    id,
    label,
    value,
    onChange,
  }: {
    id: string;
    label: string;
    value: string;
    onChange: (e: { target: { value: string } }) => void;
  }) => (
    <label htmlFor={id}>
      {label}
      <input
        id={id}
        value={value}
        onChange={(e) => onChange({ target: { value: e.target.value } })}
      />
    </label>
  ),
  SelectInput: ({
    id,
    label,
    value,
    options,
    onChange,
  }: {
    id: string;
    label: string;
    value: string | number;
    options: { id: string | number; name: string }[];
    onChange: (e: { target: { value: string } }) => void;
  }) => (
    <label htmlFor={id}>
      {label}
      <select
        id={id}
        value={value}
        onChange={(e) => onChange({ target: { value: e.target.value } })}
      >
        {options.map((o) => (
          <option key={o.id} value={o.id}>
            {o.name}
          </option>
        ))}
      </select>
    </label>
  ),
}));

import { FiltersFormDialog } from "../FiltersFormDialog";
import { FilterDateRange } from "../FilterDateRange";
import { FilterSelectField } from "../FilterSelectField";
import { FilterTextField } from "../FilterTextField";

type FormType = {
  text?: string;
  order?: number;
  from?: string;
  to?: string;
};

const Harness = ({ onClear }: { onClear: () => void }) => {
  const form = useForm<FormType>({ defaultValues: {} });
  return (
    <>
      <FiltersFormDialog<FormType>
        control={form.control}
        open
        title="Filters"
        handleClose={() => {}}
        handleSubmit={() => {}}
        handleClear={onClear}
        clearLabel="Clear all"
      >
        <FilterTextField
          control={form.control}
          name="text"
          id="t"
          label="Text"
        />
        <FilterSelectField
          control={form.control}
          name="order"
          id="o"
          label="Order"
          fallbackValue={2}
          parse={Number}
          options={[
            { id: 1, name: "asc" },
            { id: 2, name: "desc" },
          ]}
        />
        <FilterDateRange
          control={form.control}
          startName="from"
          endName="to"
          startId="from"
          endId="to"
          gridClassName="grid"
        />
      </FiltersFormDialog>
      <output data-testid="values">{JSON.stringify(form.watch())}</output>
    </>
  );
};

describe("FiltersFormDialog and filter fields", () => {
  it("renders the clear action and calls handleClear", () => {
    const onClear = vi.fn();
    render(<Harness onClear={onClear} />);
    fireEvent.click(screen.getByText("Clear all"));
    expect(onClear).toHaveBeenCalledTimes(1);
  });

  it("shows empty and fallback values for unset fields", () => {
    render(<Harness onClear={() => {}} />);
    expect((screen.getByLabelText("Text") as HTMLInputElement).value).toBe("");
    expect((screen.getByLabelText("Order") as HTMLSelectElement).value).toBe(
      "2",
    );
  });

  it("writes text, parsed select and date range values", () => {
    render(<Harness onClear={() => {}} />);
    fireEvent.change(screen.getByLabelText("Text"), {
      target: { value: "abc" },
    });
    fireEvent.change(screen.getByLabelText("Order"), {
      target: { value: "1" },
    });
    fireEvent.change(
      screen.getByLabelText(
        "_accessibility:components.table.filters.range.start",
      ),
      { target: { value: "2026-01-01" } },
    );
    fireEvent.change(
      screen.getByLabelText(
        "_accessibility:components.table.filters.range.end",
      ),
      { target: { value: "2026-02-01" } },
    );
    const values = JSON.parse(screen.getByTestId("values").textContent ?? "{}");
    expect(values).toEqual({
      text: "abc",
      order: 1,
      from: "2026-01-01",
      to: "2026-02-01",
    });
  });
});
