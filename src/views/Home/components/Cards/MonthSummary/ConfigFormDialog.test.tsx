import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";

import { AutocompleteInput, TranslationProvider } from "@sito/dashboard-app";

import { getGroupOptions } from "./utils";

vi.mock("react-i18next", () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

const categories = [
  { id: 1, name: "Necesidades Básicas", parentId: null },
  { id: 2, name: "Ocio", parentId: null },
  { id: 3, name: "Cine", parentId: 2 },
];

// AutocompleteInput reads its empty-state text from the translation context.
const Picker = () => {
  return (
    <TranslationProvider t={(key: string) => key} language="es">
      <AutocompleteInput
        multiple
        value={[]}
        label="Grupos"
        autoComplete="test-groups"
        options={getGroupOptions(categories)}
        onChange={() => {}}
      />
    </TranslationProvider>
  );
};

describe("groups picker search", () => {
  it("lists only groups and filters by the typed text", () => {
    render(<Picker />);
    const input = screen.getByLabelText("Grupos");
    fireEvent.focus(input);
    fireEvent.change(input, { target: { value: "oci" } });

    expect(screen.getByText("Ocio")).toBeTruthy();
    expect(screen.queryByText("Necesidades Básicas")).toBeNull();
    expect(screen.queryByText("Cine")).toBeNull();
  });

  it("matches without accents: 'asi' finds Básicas", () => {
    render(<Picker />);
    const input = screen.getByLabelText("Grupos");
    fireEvent.focus(input);
    fireEvent.change(input, { target: { value: "asi" } });

    expect(screen.getByText("Necesidades Básicas")).toBeTruthy();
    expect(screen.queryByText("Ocio")).toBeNull();
  });
});
