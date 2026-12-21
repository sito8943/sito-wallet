import { useEffect } from "react";

import { useAuth } from "@sito/dashboard-app";

import { DeviceType } from "../lib/api/UserDeviceClient";

import { useManager } from "./useSWManager";

import type { BasicProviderPropTypes } from "./types";

export const DEVICE_ID_STORAGE_KEY = "sito-wallet-device-id";

/** This browser's id, created once; a new one when storage is unavailable. */
export const getDeviceId = (): string => {
  try {
    const stored = localStorage.getItem(DEVICE_ID_STORAGE_KEY);
    if (stored) return stored;
    const created = crypto.randomUUID();
    localStorage.setItem(DEVICE_ID_STORAGE_KEY, created);
    return created;
  } catch {
    return crypto.randomUUID();
  }
};

/**
 * Registers this browser as a WEB device once per signed-in account and page
 * load. Best effort: a failure only means the backend learns it next time.
 */
export const DeviceRegistrationProvider = ({
  children,
}: BasicProviderPropTypes) => {
  const { account } = useAuth();
  const manager = useManager();

  useEffect(() => {
    if (!account?.id) return;
    manager.UserDevices.register({
      deviceId: getDeviceId(),
      type: DeviceType.Web,
    }).catch((error: unknown) => {
      console.error("Device registration failed:", error);
    });
  }, [account?.id, manager]);

  return <>{children}</>;
};
