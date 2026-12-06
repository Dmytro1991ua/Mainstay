import type { PaginatedResponse } from "@/shared/hooks/use-crud";
import { axiosInstance } from "@/shared/lib/api-client";
import type { components } from "@/shared/types/api-generated";

export type ChangeLogEntry = components["schemas"]["ChangeLogEntry"];
export type ChangeLogAction = ChangeLogEntry["action"];
export type ChangeLogEntityType = ChangeLogEntry["entityType"];
export type ChangeLogFilterOptions = components["schemas"]["ChangeLogFiltersResponse"]["data"];

/** Each filter takes one value; `from` and `to` are plain dates (YYYY-MM-DD), `to` includes that day. */
export type ChangeLogFilters = {
  action?: ChangeLogAction;
  entityType?: ChangeLogEntityType;
  entityId?: string;
  userId?: string;
  from?: string;
  to?: string;
};

export type ChangeLogParams = ChangeLogFilters & {
  page: number;
  limit?: number;
};

const PAGE_SIZE = 20;

export const getChangeLog = async ({
  page,
  limit = PAGE_SIZE,
  ...filters
}: ChangeLogParams): Promise<PaginatedResponse<ChangeLogEntry>> => {
  const { data } = await axiosInstance.get<{ success: true } & PaginatedResponse<ChangeLogEntry>>(
    "/change-log",
    { params: { page, limit, ...filters } },
  );
  return { data: data.data, meta: data.meta };
};

export const getChangeLogFilterOptions = async (): Promise<ChangeLogFilterOptions> => {
  const { data } = await axiosInstance.get<{ success: true; data: ChangeLogFilterOptions }>(
    "/change-log/filters",
  );
  return data.data;
};
