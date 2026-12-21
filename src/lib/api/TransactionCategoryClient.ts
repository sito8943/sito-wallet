import { BaseClient, Methods } from "@sito/dashboard-app";

// enum
import { Tables } from "./types";

// types
import type {
  CommonTransactionCategoryDto,
  TransactionCategoryDto,
  UpdateTransactionCategoryDto,
  FilterTransactionCategoryDto,
  AddTransactionCategoryDto,
  ImportPreviewTransactionCategoryDto,
  ImportDto,
} from "lib";
import { parseJSONFile } from "lib";

// config
import { config } from "../../config";

export default class TransactionCategoryClient extends BaseClient<
  Tables,
  TransactionCategoryDto,
  CommonTransactionCategoryDto,
  AddTransactionCategoryDto,
  UpdateTransactionCategoryDto,
  FilterTransactionCategoryDto,
  ImportPreviewTransactionCategoryDto
> {
  /**
   */
  constructor() {
    super(
      Tables.TransactionCategories,
      config.apiUrl,
      config.auth.user,
      true,
      config.auth.clientConfig,
    );
  }

  async processImport(
    file: File,
    override?: boolean,
  ): Promise<ImportPreviewTransactionCategoryDto[]> {
    const items = await parseJSONFile<TransactionCategoryDto>(file);
    return await this.api.doQuery<ImportPreviewTransactionCategoryDto[]>(
      `${this.table}/import/process${override ? `?override=true` : ""}`,
      Methods.POST,
      items,
      this.api.defaultTokenAcquirer(),
    );
  }

  /**
   * Updates several categories in one request; answers the updated count.
   * The server copies every field, so each element must be the full category.
   */
  async updateBatch(data: UpdateTransactionCategoryDto[]): Promise<number> {
    return await this.api.patch(`${this.table}/batch`, data);
  }

  async import(
    data: ImportDto<ImportPreviewTransactionCategoryDto>,
  ): Promise<number> {
    return await this.api.post(`${this.table}/import`, data);
  }
}
