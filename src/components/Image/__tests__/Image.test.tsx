import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";

vi.mock("../../../config", () => ({
  config: { apiUrl: "https://api.test" },
}));

import { Image } from "../Image";

describe("Image", () => {
  it("renders the signed API path as a lazy plain image", () => {
    render(<Image endpoint="/files/profile-photos/a.png?sig=x" alt="Seller" />);

    const img = screen.getByRole("img", { name: "Seller" });
    expect(img).toHaveAttribute(
      "src",
      "https://api.test/files/profile-photos/a.png?sig=x",
    );
    expect(img).toHaveAttribute("loading", "lazy");
  });

  it("keeps absolute URLs as they are", () => {
    render(<Image endpoint="https://cdn.test/a.png" alt="Seller" />);

    expect(screen.getByRole("img", { name: "Seller" })).toHaveAttribute(
      "src",
      "https://cdn.test/a.png",
    );
  });

  it("shows the fallback and reports when the image fails", () => {
    const onLoadError = vi.fn();
    render(
      <Image
        endpoint="/broken"
        alt="Broken"
        fallback={<span>fallback</span>}
        onLoadError={onLoadError}
      />,
    );

    fireEvent.error(screen.getByRole("img", { name: "Broken" }));

    expect(onLoadError).toHaveBeenCalledOnce();
    expect(screen.queryByRole("img")).not.toBeInTheDocument();
    expect(screen.getByText("fallback")).toBeInTheDocument();
  });

  it("retries when the URL changes after a failure", () => {
    const { rerender } = render(<Image endpoint="/old" alt="Photo" />);
    fireEvent.error(screen.getByRole("img", { name: "Photo" }));
    expect(screen.queryByRole("img")).not.toBeInTheDocument();

    rerender(<Image endpoint="/new" alt="Photo" />);

    expect(screen.getByRole("img", { name: "Photo" })).toHaveAttribute(
      "src",
      "https://api.test/new",
    );
  });

  it("renders only the fallback without an endpoint", () => {
    render(<Image endpoint="" alt="None" fallback={<span>none</span>} />);

    expect(screen.queryByRole("img")).not.toBeInTheDocument();
    expect(screen.getByText("none")).toBeInTheDocument();
  });
});
