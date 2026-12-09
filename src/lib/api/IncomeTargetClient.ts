import { APIClient, Methods, type QueryResult } from "@sito/dashboard-app";

// enum
import { Tables } from "./types";

// config
import { config } from "../../config";

// types
import type { IncomeTargetDto, SetIncomeTargetDto } from "lib";

/** A year has at most 12 targets: one page holds them all. */
const YEAR_PAGE_SIZE = 12;

/** Monthly income targets ("Finanzas del mes"), shared with the Android app. */
export default class IncomeTargetClient {
  table: Tables = Tables.IncomeTargets;
  api: APIClient = new APIClient(
    config.apiUrl,
    config.auth.user,
    true,
    undefined,
    config.auth.clientConfig,
  );

  /** Live targets of a year, oldest month first. */
  async getYear(year: number): Promise<IncomeTargetDto[]> {
    const params = new URLSearchParams({
      filters: `year==${year}`,
      pageSize: String(YEAR_PAGE_SIZE),
    });
    const page = await this.api.doQuery<QueryResult<IncomeTargetDto>>(
      `${this.table}?${params.toString()}`,
      Methods.GET,
      undefined,
      this.api.defaultTokenAcquirer(),
    );
    return page.items;
  }

  /** Creates the month's target, or updates it if the month already has one. */
  async set(data: SetIncomeTargetDto): Promise<number> {
    return await this.api.doQuery<number, SetIncomeTargetDto>(
      this.table,
      Methods.POST,
      data,
      this.api.defaultTokenAcquirer(),
    );
  }

  async remove(id: number): Promise<number> {
    return await this.api.doQuery<number, number[]>(
      this.table,
      Methods.DELETE,
      [id],
      this.api.defaultTokenAcquirer(),
    );
  }
}
