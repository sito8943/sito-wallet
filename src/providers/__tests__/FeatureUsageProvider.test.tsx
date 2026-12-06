import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { ReactNode } from "react";

const { mockUseConsent, gatedProps } = vi.hoisted(() => ({
  mockUseConsent: vi.fn(),
  gatedProps: vi.fn(),
}));

vi.mock("../Consent", () => ({ useConsent: () => mockUseConsent() }));

vi.mock("../FeatureUsage/PageUsageTracker", () => ({
  PageUsageTracker: () => <span data-testid="page-tracker" />,
}));

vi.mock("@sito/app-core/usage", () => ({
  ConsentGatedUsageProvider: (props: {
    allowed: boolean;
    children: ReactNode;
  }) => {
    gatedProps(props);
    return <div data-testid="gated">{props.children}</div>;
  },
  createUseTrackFeature: () => () => () => {},
}));

import { FeatureUsageProvider } from "../FeatureUsage/FeatureUsageProvider";

describe("FeatureUsageProvider", () => {
  beforeEach(() => {
    gatedProps.mockClear();
  });

  it.each([
    [true, true],
    [false, false],
    [null, false],
    [undefined, false],
  ])("analytics %s -> allowed %s", (analytics, allowed) => {
    mockUseConsent.mockReturnValue({ analytics });
    render(<FeatureUsageProvider>child</FeatureUsageProvider>);
    expect(gatedProps.mock.calls[0][0].allowed).toBe(allowed);
  });

  it("passes a stable config and renders tracker and children inside", () => {
    mockUseConsent.mockReturnValue({ analytics: true });
    const { rerender } = render(
      <FeatureUsageProvider>child</FeatureUsageProvider>,
    );
    rerender(<FeatureUsageProvider>child</FeatureUsageProvider>);
    const [first, second] = gatedProps.mock.calls.map((c) => c[0].config);
    expect(first).toBe(second);
    expect(screen.getByTestId("gated")).toContainElement(
      screen.getByTestId("page-tracker"),
    );
    expect(screen.getByText("child")).toBeInTheDocument();
  });
});
