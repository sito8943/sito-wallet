import { TranslationProvider } from "@sito/dashboard";
import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { useForm } from "react-hook-form";
import { describe, expect, it, vi } from "vitest";

import type { AccountFormType } from "../../../types";
import { emptyAccount, formToUpdateDto } from "../../../utils";
import { SavingsInterestField } from "../../SavingsInterestField";

vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key: string, options?: Record<string, unknown>) =>
      key.replace("_entities:account.interest.", "") +
      (options ? ` ${Object.values(options).join(" ")}` : ""),
    i18n: { language: "en" },
  }),
}));

// The barrel pulls in the PWA virtual module, missing in tests.
vi.mock(
  "components",
  async () => await import("../../../../../components/Accordion"),
);

const onSave = vi.fn();

const Form = ({ values }: { values?: Partial<AccountFormType> }) => {
  const { control, setValue, handleSubmit } = useForm<AccountFormType>({
    defaultValues: {
      ...emptyAccount,
      type: 2,
      interestRate: 1.15,
      ...values,
    },
  });
  return (
    <TranslationProvider t={(key: string) => key} language="en">
      <SavingsInterestField
        control={control}
        setValue={setValue}
        isLoading={false}
      />
      <button
        type="button"
        onClick={() =>
          void handleSubmit((form) => onSave(formToUpdateDto(form)))()
        }
      >
        save
      </button>
    </TranslationProvider>
  );
};

const type = (label: string, value: string, index = 0) =>
  fireEvent.change(screen.getAllByLabelText(label)[index], {
    target: { value },
  });

describe("rate bands in the account form", () => {
  it("adds bands from the dialog and sends them with the account", async () => {
    render(<Form />);
    fireEvent.click(screen.getByText("edit"));
    fireEvent.click(screen.getByText("periods.add"));
    type("periods.from", "2026-12-26");
    type("periods.upTo", "3000");
    type("periods.rate", "2.72");
    type("periods.aer", "2.75");
    fireEvent.click(screen.getByText("save"));

    await waitFor(() => expect(onSave).toHaveBeenCalledTimes(1));
    expect(onSave.mock.calls[0][0].interestRatePeriods).toEqual([
      {
        from: "2026-12-26",
        bands: [
          { upTo: 3000, rate: 2.72, aer: 2.75 },
          { upTo: null, rate: 1.15, aer: null },
        ],
      },
    ]);
  });

  it("blocks saving incomplete bands even with the dialog never opened", async () => {
    onSave.mockClear();
    render(
      <Form
        values={{
          interestRatePeriods: [
            { from: "", bands: [{ upTo: null, rate: 1, aer: null }] },
          ],
        }}
      />,
    );
    fireEvent.click(screen.getByText("save"));

    expect(await screen.findByText("invalid")).toBeInTheDocument();
    expect(onSave).not.toHaveBeenCalled();

    fireEvent.click(screen.getByText("edit"));
    expect(screen.getByRole("alert")).toHaveTextContent(
      "periods.errors.fromRequired",
    );
  });

  it("removes bands and dates; removing the last date clears them", async () => {
    onSave.mockClear();
    const band = { upTo: 10, rate: 1, aer: null };
    render(
      <Form
        values={{
          interestRatePeriods: [
            { from: "2020-01-01", bands: [band, { ...band, upTo: null }] },
          ],
        }}
      />,
    );
    expect(screen.getByText("summaryRate 1% / 1")).toBeInTheDocument();
    fireEvent.click(screen.getByText("edit"));
    const list = screen.getByRole("list");
    fireEvent.click(within(list).getByLabelText("periods.removeBand"));
    expect(within(list).getByText("periods.wholeBalance")).toBeInTheDocument();
    fireEvent.click(within(list).getByLabelText("periods.remove"));
    fireEvent.click(screen.getByText("save"));

    await waitFor(() => expect(onSave).toHaveBeenCalledTimes(1));
    expect(onSave.mock.calls[0][0].interestRatePeriods).toEqual([]);
  });
});
