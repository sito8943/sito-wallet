import type { BaseCommonEntityDto } from "@sito/dashboard-app";
import { BaseClient } from "@sito/dashboard-app";

// enum
import { Tables } from "./types";

// types
import type {
  DashboardDto,
  UpdateDashboardDto,
  AddDashboardDto,
  FilterDashboardDto,
  UpdateDashboardCardTitleDto,
  UpdateDashboardCardConfigDto,
  ReorderDashboardCardsDto,
  ImportPreviewDashboardDto,
} from "lib";

// config
import { config } from "../../config";

export default class DashboardClient extends BaseClient<
  Tables,
  DashboardDto,
  BaseCommonEntityDto,
  AddDashboardDto,
  UpdateDashboardDto,
  FilterDashboardDto,
  ImportPreviewDashboardDto
> {
  /**
   */
  constructor() {
    super(
      Tables.UserDashboardConfig,
      config.apiUrl,
      config.auth.user,
      true,
      config.auth.clientConfig,
    );
  }

  async updateCardTitle(data: UpdateDashboardCardTitleDto): Promise<number> {
    return await this.api.patch(`${this.table}/update-card-title`, data);
  }

  async updateCardConfig(data: UpdateDashboardCardConfigDto): Promise<number> {
    return await this.api.patch(`${this.table}/update-card-config`, data);
  }

  async reorderCards(data: ReorderDashboardCardsDto): Promise<number> {
    return await this.api.patch(`${this.table}/reorder`, data);
  }

  /**
   * Creates the default card list (month summary, balance trend, goals).
   * Without `force` the server only does it the first time; with `force` it
   * also does it when the user has zero cards. Returns the current list.
   */
  async default(force?: boolean): Promise<DashboardDto[]> {
    return await this.api.post(
      `${this.table}/default${force ? "?force=true" : ""}`,
      {},
    );
  }

  async delete(ids: number[]): Promise<number> {
    return await this.api.delete(this.table, ids);
  }
}
