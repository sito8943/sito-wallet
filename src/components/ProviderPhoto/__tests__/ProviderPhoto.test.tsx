import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";

vi.mock("../../../config", () => ({
  config: { apiUrl: "https://api.test/" },
}));

import { ProviderPhoto } from "../ProviderPhoto";

const local = "files/profile-photos/a.jpg?sig=x&exp=1";

describe("ProviderPhoto", () => {
  it("loads the original by default", () => {
    render(<ProviderPhoto photo={local} alt="Seller" />);

    expect(screen.getByRole("img", { name: "Seller" })).toHaveAttribute(
      "src",
      `https://api.test/${local}`,
    );
  });

  it("loads the small copy when asked for a thumbnail", () => {
    render(<ProviderPhoto photo={local} alt="Seller" thumbnail />);

    expect(screen.getByRole("img", { name: "Seller" })).toHaveAttribute(
      "src",
      `https://api.test/${local}&size=thumb`,
    );
  });

  it("keeps external photos untouched", () => {
    render(
      <ProviderPhoto
        photo="https://cdn.test/logo.png"
        alt="Seller"
        thumbnail
      />,
    );

    expect(screen.getByRole("img", { name: "Seller" })).toHaveAttribute(
      "src",
      "https://cdn.test/logo.png",
    );
  });
});
