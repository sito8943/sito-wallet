import {
  BaseClient,
  Methods,
  parseQueries,
  type QueryParam,
  type QueryResult,
} from "@sito/dashboard-app";

// enum
import { Tables } from "./types";

// types
import type {
  CommonTransactionDto,
  TransactionDto,
  UpdateTransactionDto,
  FilterTransactionDto,
  AddTransactionDto,
  TransactionTypeResumeDto,
  TransactionCategoryAverageDto,
  FilterTransactionCategoryAverageDto,
  FilterMonthSummaryDto,
  FilterMonthFlowDto,
  MonthFlowDto,
  MonthSummaryDto,
  TransactionTypeResumeBatchDto,
  TransactionTypeResumeBatchRequestDto,
  FilterTransactionTypeResumeDto,
  TransactionTypeGroupedDto,
  FilterTransactionGroupedByTypeDto,
  TransactionWeeklySpentDto,
  FilterWeeklyTransactionDto,
  ImportPreviewTransactionDto,
  ImportDto,
  AssignTransactionAccountDto,
  AssignTransactionCategoryDto,
  TransferTransactionDto,
  TransferTransactionResponseDto,
  ReceiptDraftDto,
} from "lib";
import { parseJSONFile, TransactionType } from "lib";

// utils
import { config } from "../../config";
import { sendFile } from "./fileUpload";

type UnknownRangeValue = {
  start?: unknown;
  end?: unknown;
};

type TransactionTypeResumeBatchTransportItem = Omit<
  TransactionTypeResumeBatchRequestDto["items"][number],
  "type"
> & {
  type: "IN" | "OUT";
};

type TransactionTypeResumeBatchTransportRequest = {
  items: TransactionTypeResumeBatchTransportItem[];
};

const TRASH_FILTER_KEYS = new Set(["softdeletescope", "status", "deletedat"]);

export default class TransactionClient extends BaseClient<
  Tables,
  TransactionDto,
  CommonTransactionDto,
  AddTransactionDto,
  UpdateTransactionDto,
  FilterTransactionDto,
  ImportPreviewTransactionDto
> {
  private parseTransactionTypeResumeType(
    type: FilterTransactionTypeResumeDto["type"],
  ): "IN" | "OUT" {
    return Number(type) === Number(TransactionType.Out) ? "OUT" : "IN";
  }

  private stripTrashKeysFromFilter(filters?: string): string | undefined {
    if (typeof filters !== "string") return undefined;

    const sanitized = filters
      .split(",")
      .map((segment) => segment.trim())
      .filter(Boolean)
      .filter((segment) => {
        const parsed = segment.match(
          /^([A-Za-z0-9_.-]+)\s*(==|=|!=|>=|<=|>|<)/,
        );
        if (!parsed) return true;

        return !TRASH_FILTER_KEYS.has(parsed[1].toLowerCase());
      });

    return sanitized.length ? sanitized.join(",") : undefined;
  }

  private parseRangeBoundary(value: unknown): string | undefined {
    if (value instanceof Date) {
      return Number.isNaN(value.getTime()) ? undefined : value.toISOString();
    }

    if (typeof value === "number") {
      return Number.isFinite(value) ? String(value) : undefined;
    }

    if (typeof value !== "string") return undefined;

    const normalized = value.trim();
    return normalized.length ? normalized : undefined;
  }

  private parseDeletedAtRange(
    value: FilterTransactionGroupedByTypeDto["deletedAt"],
  ): { start?: string; end?: string } | undefined {
    if (!value || typeof value !== "object" || Array.isArray(value)) {
      return undefined;
    }

    const parsedValue = value as UnknownRangeValue;
    const start = this.parseRangeBoundary(parsedValue.start);
    const end = this.parseRangeBoundary(parsedValue.end);

    if (start === undefined && end === undefined) return undefined;

    return {
      ...(start !== undefined ? { start } : {}),
      ...(end !== undefined ? { end } : {}),
    };
  }

  private buildGroupedByTypeFilters(
    filters?: string,
    date?: FilterTransactionGroupedByTypeDto["date"],
    deletedAt?: FilterTransactionGroupedByTypeDto["deletedAt"],
  ): string | undefined {
    const values: string[] = [];

    const cleanedFilters = this.stripTrashKeysFromFilter(filters);
    if (cleanedFilters) {
      values.push(cleanedFilters);
    }

    if (date?.start) {
      values.push(`date>=${date.start}`);
    }

    if (date?.end) {
      values.push(`date<=${date.end}`);
    }

    const deletedAtRange = this.parseDeletedAtRange(deletedAt);
    if (deletedAtRange?.start) {
      values.push(`deletedAt>=${deletedAtRange.start}`);
    }

    if (deletedAtRange?.end) {
      values.push(`deletedAt<=${deletedAtRange.end}`);
    }

    return values.length ? values.join(",") : undefined;
  }

  /**
   */
  constructor() {
    super(
      Tables.Transactions,
      config.apiUrl,
      config.auth.user,
      true,
      config.auth.clientConfig,
    );
  }

  async transfer(
    data: TransferTransactionDto,
  ): Promise<TransferTransactionResponseDto> {
    return await this.api.post(`${Tables.Transactions}/transfer`, data);
  }

  /**
   * Paginated list. `excludedCategoryIds` travels as repeated top-level
   * params (parent-aware on the server), not inside the `filters` expression.
   */
  async get(
    query?: QueryParam<TransactionDto>,
    filters?: FilterTransactionDto,
  ): Promise<QueryResult<TransactionDto>> {
    const { excludedCategoryIds, ...rest } = filters ?? {};
    const excluded = [...new Set(excludedCategoryIds ?? [])].sort(
      (left, right) => left - right,
    );
    if (!excluded.length) return super.get(query, filters);

    const searchParams = new URLSearchParams();
    excluded.forEach((categoryId) => {
      searchParams.append("excludedCategoryIds", String(categoryId));
    });
    const listUrl = parseQueries<TransactionDto, FilterTransactionDto>(
      this.table,
      query,
      rest,
    );
    const separator = listUrl.includes("?") ? "&" : "?";

    return await this.api.doQuery<QueryResult<TransactionDto>>(
      `${listUrl}${separator}${searchParams.toString()}`,
      Methods.GET,
      undefined,
      this.api.defaultTokenAcquirer(),
    );
  }

  async getCommon(
    filters: FilterTransactionDto,
    query?: QueryParam<CommonTransactionDto>,
  ): Promise<CommonTransactionDto[]> {
    const builtUrl = parseQueries<CommonTransactionDto, FilterTransactionDto>(
      `${Tables.Transactions}/common`,
      query,
      filters,
    );

    return await this.api.doQuery<CommonTransactionDto[]>(
      builtUrl,
      Methods.GET,
      undefined,
      this.api.defaultTokenAcquirer(),
    );
  }

  async getTypeResume(
    filters: FilterTransactionTypeResumeDto,
  ): Promise<TransactionTypeResumeDto> {
    const accountIds = filters.accountIds?.length
      ? [...new Set(filters.accountIds)]
      : filters.accountId
        ? [filters.accountId]
        : [];
    const searchParams = new URLSearchParams({
      filters: accountIds.map((id) => `account==${id}`).join(","),
      type: this.parseTransactionTypeResumeType(filters.type),
    });

    if (filters.time) {
      searchParams.set("time", filters.time);
    }

    [...new Set(filters.excludedCategoryIds ?? [])]
      .sort((left, right) => left - right)
      .forEach((categoryId) => {
        searchParams.append("excludedCategoryIds", String(categoryId));
      });

    const builtUrl = `${Tables.Transactions}/type-resume?${searchParams.toString()}`;

    return await this.api.doQuery<TransactionTypeResumeDto>(
      builtUrl,
      Methods.GET,
      undefined,
      this.api.defaultTokenAcquirer(),
    );
  }

  async getCategoryAverage(
    filters: FilterTransactionCategoryAverageDto,
  ): Promise<TransactionCategoryAverageDto> {
    const searchParams = new URLSearchParams({
      from: filters.from,
      to: filters.to,
      granularity: filters.granularity,
    });

    if (filters.accountId) {
      searchParams.set("accountId", String(filters.accountId));
    }

    if (filters.type !== undefined) {
      searchParams.set(
        "type",
        this.parseTransactionTypeResumeType(filters.type),
      );
    }

    [...new Set(filters.categoryIds ?? [])]
      .sort((left, right) => left - right)
      .forEach((categoryId) => {
        searchParams.append("categoryIds", String(categoryId));
      });
    [...new Set(filters.excludedCategoryIds ?? [])]
      .sort((left, right) => left - right)
      .forEach((categoryId) => {
        searchParams.append("excludedCategoryIds", String(categoryId));
      });

    const builtUrl = `${Tables.Transactions}/category-average?${searchParams.toString()}`;

    return await this.api.doQuery<TransactionCategoryAverageDto>(
      builtUrl,
      Methods.GET,
      undefined,
      this.api.defaultTokenAcquirer(),
    );
  }

  async getMonthSummary(
    filters: FilterMonthSummaryDto,
  ): Promise<MonthSummaryDto> {
    const searchParams = new URLSearchParams({
      year: String(filters.year),
      month: String(filters.month),
      period: filters.period,
    });
    [...new Set(filters.accountIds ?? [])]
      .sort((left, right) => left - right)
      .forEach((accountId) => {
        searchParams.append("accountIds", String(accountId));
      });
    [...new Set(filters.excludedCategoryIds ?? [])]
      .sort((left, right) => left - right)
      .forEach((categoryId) => {
        searchParams.append("excludedCategoryIds", String(categoryId));
      });

    return await this.api.doQuery<MonthSummaryDto>(
      `${Tables.Transactions}/month-summary?${searchParams.toString()}`,
      Methods.GET,
      undefined,
      this.api.defaultTokenAcquirer(),
    );
  }

  async getMonthFlow(filters: FilterMonthFlowDto): Promise<MonthFlowDto> {
    const searchParams = new URLSearchParams({
      year: String(filters.year),
      month: String(filters.month),
      months: String(filters.months),
    });

    [...new Set(filters.accountIds ?? [])]
      .sort((left, right) => left - right)
      .forEach((accountId) => {
        searchParams.append("accountIds", String(accountId));
      });
    [...new Set(filters.excludedCategoryIds ?? [])]
      .sort((left, right) => left - right)
      .forEach((categoryId) => {
        searchParams.append("excludedCategoryIds", String(categoryId));
      });
    // Not sorted: the order of `categoryIds` defines the columns
    [...new Set(filters.categoryIds ?? [])].forEach((categoryId) => {
      searchParams.append("categoryIds", String(categoryId));
    });

    return await this.api.doQuery<MonthFlowDto>(
      `${Tables.Transactions}/month-flow?${searchParams.toString()}`,
      Methods.GET,
      undefined,
      this.api.defaultTokenAcquirer(),
    );
  }

  async getTypeResumeBatch(
    request: TransactionTypeResumeBatchRequestDto,
  ): Promise<TransactionTypeResumeBatchDto> {
    const body: TransactionTypeResumeBatchTransportRequest = {
      items: request.items.map((item) => ({
        ...item,
        type: this.parseTransactionTypeResumeType(item.type),
      })),
    };

    return await this.api.doQuery<TransactionTypeResumeBatchDto>(
      `${Tables.Transactions}/type-resume/batch`,
      Methods.POST,
      body,
      this.api.defaultTokenAcquirer(),
    );
  }

  async getGroupedByType(
    filters: FilterTransactionGroupedByTypeDto,
  ): Promise<TransactionTypeGroupedDto> {
    const builtUrl = parseQueries<
      TransactionTypeGroupedDto,
      FilterTransactionGroupedByTypeDto
    >(`${Tables.Transactions}/grouped-by-type`, undefined, {
      accountId: filters.accountId,
      userId: filters.userId,
      filters: this.buildGroupedByTypeFilters(
        filters.filters,
        filters.date,
        filters.deletedAt,
      ),
    });
    return await this.api.doQuery<TransactionTypeGroupedDto>(
      builtUrl,
      Methods.GET,
      undefined,
      this.api.defaultTokenAcquirer(),
    );
  }

  async weekly(
    filters: FilterWeeklyTransactionDto,
  ): Promise<TransactionWeeklySpentDto> {
    const builtUrl = parseQueries<
      TransactionWeeklySpentDto,
      FilterTransactionDto
    >(`${Tables.Transactions}/weekly`, undefined, filters);

    return await this.api.doQuery<TransactionWeeklySpentDto>(
      builtUrl,
      Methods.GET,
      undefined,
      this.api.defaultTokenAcquirer(),
    );
  }

  async processImport(
    file: File,
    override?: boolean,
  ): Promise<ImportPreviewTransactionDto[]> {
    const items = await parseJSONFile<TransactionDto>(file);
    return await this.api.doQuery<ImportPreviewTransactionDto[]>(
      `${this.table}/import/process${override ? `?override=true` : ""}`,
      Methods.POST,
      items,
      this.api.defaultTokenAcquirer(),
    );
  }

  async import(data: ImportDto<ImportPreviewTransactionDto>): Promise<number> {
    return await this.api.post(`${this.table}/import`, data);
  }

  async assignAccount(data: AssignTransactionAccountDto): Promise<number> {
    return await this.api.patch(`${this.table}/assign-account`, data);
  }

  async assignCategory(data: AssignTransactionCategoryDto): Promise<number> {
    return await this.api.patch(`${this.table}/assign-category`, data);
  }

  /** Reads a receipt photo into a transaction draft. Nothing is saved. */
  async scanReceipt(file: File): Promise<ReceiptDraftDto> {
    return await sendFile<ReceiptDraftDto>(
      `${config.apiUrl}receipts/scan`,
      file,
      this.api.defaultTokenAcquirer(),
      Methods.POST,
    );
  }
}
