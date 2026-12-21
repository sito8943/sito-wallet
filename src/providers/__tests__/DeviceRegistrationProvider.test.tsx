import { render, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mockUseAuth = vi.fn();
const mockRegister = vi.fn(() => Promise.resolve());

vi.mock("@sito/dashboard-app", () => ({
  useAuth: () => mockUseAuth(),
}));

vi.mock("../useSWManager", () => ({
  useManager: () => ({ UserDevices: { register: mockRegister } }),
}));

import {
  DEVICE_ID_STORAGE_KEY,
  DeviceRegistrationProvider,
  getDeviceId,
} from "../DeviceRegistrationProvider";

describe("DeviceRegistrationProvider", () => {
  beforeEach(() => {
    mockRegister.mockClear();
    localStorage.clear();
  });

  it("registers this browser as WEB once signed in", async () => {
    mockUseAuth.mockReturnValue({ account: { id: 7 } });
    render(
      <DeviceRegistrationProvider>
        <span />
      </DeviceRegistrationProvider>,
    );
    await waitFor(() => expect(mockRegister).toHaveBeenCalledTimes(1));
    expect(mockRegister).toHaveBeenCalledWith({
      deviceId: localStorage.getItem(DEVICE_ID_STORAGE_KEY),
      type: "WEB",
    });
  });

  it("logs a failed registration instead of swallowing it", async () => {
    const error = new Error("offline");
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    mockRegister.mockRejectedValueOnce(error);
    mockUseAuth.mockReturnValue({ account: { id: 7 } });
    render(
      <DeviceRegistrationProvider>
        <span>child</span>
      </DeviceRegistrationProvider>,
    );
    await waitFor(() =>
      expect(spy).toHaveBeenCalledWith("Device registration failed:", error),
    );
    spy.mockRestore();
  });

  it("does nothing without an account", () => {
    mockUseAuth.mockReturnValue({ account: null });
    render(
      <DeviceRegistrationProvider>
        <span />
      </DeviceRegistrationProvider>,
    );
    expect(mockRegister).not.toHaveBeenCalled();
  });

  it("keeps the same id across calls", () => {
    expect(getDeviceId()).toBe(getDeviceId());
  });
});
