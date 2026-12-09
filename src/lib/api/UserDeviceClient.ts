import { APIClient, Methods } from "@sito/dashboard-app";

// enum
import { Tables } from "./types";

// config
import { config } from "../../config";

/** Kinds of client the backend tells apart. */
export enum DeviceType {
  Web = "WEB",
  Android = "ANDROID",
}

export type RegisterDeviceDto = { deviceId: string; type: DeviceType };

/**
 * Tells the backend this user opened this client, so it knows who never used
 * the web (and can still change their untouched default dashboard).
 */
export default class UserDeviceClient {
  table: Tables = Tables.UserDevices;
  api: APIClient = new APIClient(
    config.apiUrl,
    config.auth.user,
    true,
    undefined,
    config.auth.clientConfig,
  );

  async register(data: RegisterDeviceDto): Promise<void> {
    await this.api.doQuery<unknown, RegisterDeviceDto>(
      this.table,
      Methods.POST,
      data,
      this.api.defaultTokenAcquirer(),
    );
  }
}
