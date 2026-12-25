import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { useForm } from "react-hook-form";
import { describe, expect, it, vi } from "vitest";

import type { CommonAccountDto, CommonTransactionCategoryDto } from "lib";
import { AccountType, RewardsRounding, TransactionType } from "lib";

import type { TransactionFormType } from "../../../types";
import { addEmptyTransaction, dtoToForm, formToDto } from "../../../utils";
import { TransactionRewardsField } from "../TransactionRewardsField";

vi.mock("react-i18next", async (importOriginal) => ({
  ...(await importOriginal<typeof import("react-i18next")>()),
  useTranslation: () => ({
    t: (key: string, params?: { points?: string; name?: string }) =>
      params?.points ? `+${params.points} ${params.name}` : key,
    i18n: { language: "en" },
  }),
}));

vi.mock("components/InfoTooltip", () => ({ InfoTooltip: () => null }));

const updatedAt = new Date("2026-12-25");
const LABEL = "_entities:transaction.rewardsMultiplier.label";

const card: CommonAccountDto = {
  id: 1,
  name: "Revolut",
  currency: null,
  type: AccountType.Card,
  rewardsName: "RevPoints",
  rewardsRule: {
    spendUnit: 10,
    pointsPerUnit: 1,
    rounding: RewardsRounding.Exact,
    startDate: "2026-01-01",
    excludedCategoryIds: [90],
  },
  updatedAt,
};

const rides: CommonTransactionCategoryDto = {
  id: 5,
  name: "Rides",
  color: null,
  auto: false,
  type: TransactionType.Out,
  updatedAt,
};

const base: TransactionFormType = {
  ...addEmptyTransaction({ ...card, rewardsRule: undefined }, [rides]),
  id: 0,
  amount: 20,
  date: "2026-12-24T20:00",
};

const onSubmit = vi.fn();

function Harness({
  values,
  accounts = [card],
}: {
  values?: Partial<TransactionFormType>;
  accounts?: CommonAccountDto[];
}) {
  const { control, handleSubmit } = useForm<TransactionFormType>({
    defaultValues: { ...base, ...values },
  });
  return (
    <form onSubmit={handleSubmit((data) => onSubmit(formToDto(data)))}>
      <TransactionRewardsField control={control} accounts={accounts} />
      <button type="submit">save</button>
    </form>
  );
}

describe("TransactionRewardsField", () => {
  it("previews the points while typing the multiplier and sends it", async () => {
    render(<Harness />);
    expect(screen.getByText("+2 RevPoints")).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(LABEL), { target: { value: "15" } });
    expect(await screen.findByText("+30 RevPoints")).toBeInTheDocument();

    fireEvent.click(screen.getByText("save"));
    await waitFor(() =>
      expect(onSubmit).toHaveBeenCalledWith(
        expect.objectContaining({ rewardsMultiplier: 15 }),
      ),
    );
  });

  it("clears the multiplier with null", async () => {
    onSubmit.mockClear();
    render(<Harness values={{ rewardsMultiplier: 15 }} />);
    fireEvent.change(screen.getByLabelText(LABEL), { target: { value: "" } });
    fireEvent.click(screen.getByText("save"));
    await waitFor(() =>
      expect(onSubmit).toHaveBeenCalledWith(
        expect.objectContaining({ rewardsMultiplier: null }),
      ),
    );
  });

  it("blocks an invalid multiplier", async () => {
    onSubmit.mockClear();
    render(<Harness values={{ rewardsMultiplier: 0 }} />);
    fireEvent.click(screen.getByText("save"));
    expect(
      await screen.findByText(
        "_entities:transaction.rewardsMultiplier.invalid",
      ),
    ).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it.each([
    ["an income", { categories: [{ ...rides, type: TransactionType.In }] }],
    ["no category", { categories: [] }],
    ["an excluded category", { categories: [{ ...rides, id: 90 }] }],
    ["an excluded group", { categories: [{ ...rides, parentId: 90 }] }],
    ["an automatic movement", { categories: [{ ...rides, auto: true }] }],
    ["a date before the start", { date: "2025-12-31T20:00" }],
  ])("is hidden for %s", (_name, values) => {
    render(<Harness values={values} />);
    expect(screen.queryByLabelText(LABEL)).not.toBeInTheDocument();
  });

  it("is hidden for an account without rewards", () => {
    render(<Harness accounts={[{ ...card, rewardsRule: undefined }]} />);
    expect(screen.queryByLabelText(LABEL)).not.toBeInTheDocument();
  });

  it("shows on an automatic movement that did earn points", () => {
    render(
      <Harness
        values={{ categories: [{ ...rides, auto: true }], rewardsPoints: 2 }}
      />,
    );
    expect(screen.getByLabelText(LABEL)).toBeInTheDocument();
  });

  it("keeps the saved multiplier when editing", () => {
    const form = dtoToForm({
      id: 7,
      description: "Uber",
      auto: false,
      amount: 20,
      account: card,
      categories: [rides],
      date: "2026-12-24T20:00:00",
      rewardsMultiplier: 15,
      createdAt: updatedAt,
      updatedAt,
      deletedAt: null,
    });
    expect(formToDto(form).rewardsMultiplier).toBe(15);
  });
});
