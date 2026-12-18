import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";

const mockTrack = vi.fn();
vi.mock("providers", () => ({
  useTrackFeature: () => mockTrack,
}));

vi.mock("hooks", () => ({
  useOnlineStatus: () => true,
}));

vi.mock("react-i18next", () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

vi.mock("@sito/dashboard-app", () => ({
  Error: ({
    message,
    error,
    onRetry,
  }: {
    message?: string;
    error?: Error | null;
    onRetry?: () => void;
  }) => (
    <div role="alert">
      <p>{message ?? error?.message}</p>
      {onRetry && (
        <button type="button" onClick={onRetry}>
          retry
        </button>
      )}
    </div>
  ),
}));

import { QueryError } from "../QueryError";

const failure = { status: 500, message: "Server error", requestId: "req-42" };

describe("QueryError", () => {
  beforeEach(() => mockTrack.mockReset());

  it("announces the failure as an alert", () => {
    render(<QueryError error={failure} onRetry={vi.fn()} />);

    expect(screen.getByRole("alert")).toHaveTextContent("Server error");
  });

  it("hides the error id until a retry has not helped", () => {
    const onRetry = vi.fn();
    render(<QueryError error={failure} onRetry={onRetry} />);

    expect(screen.queryByText("req-42")).toBeNull();

    fireEvent.click(screen.getByText("retry"));

    expect(onRetry).toHaveBeenCalledTimes(1);
    expect(mockTrack).toHaveBeenCalledWith("error.retry");
    expect(screen.getByText("req-42")).toBeInTheDocument();
  });

  it("counts the copy of the error id", () => {
    render(<QueryError error={failure} onRetry={vi.fn()} />);
    fireEvent.click(screen.getByText("retry"));

    fireEvent.click(
      screen.getByRole("button", { name: "_accessibility:errors.copyId" }),
    );

    expect(mockTrack).toHaveBeenCalledWith("error.copy_id");
  });

  it("shows the id at once when there is nothing to retry", () => {
    render(<QueryError error={failure} />);

    expect(screen.getByText("req-42")).toBeInTheDocument();
  });

  it("shows no id when the error carries none", () => {
    render(
      <QueryError
        error={{ status: 500, message: "Server error" }}
        onRetry={vi.fn()}
      />,
    );
    fireEvent.click(screen.getByText("retry"));

    expect(
      screen.queryByText("_accessibility:errors.id", { exact: false }),
    ).toBeNull();
  });
});
