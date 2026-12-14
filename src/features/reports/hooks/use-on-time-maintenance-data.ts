import { flattenPages } from "@/shared/hooks/use-crud";

import { useOnTimeMaintenanceQuery } from "./use-reports";

import type { OnTimeParams } from "../api/reports.api";

export const useOnTimeMaintenanceData = (params: OnTimeParams) => {
  const { data, isPending, isError, refetch, hasNextPage, fetchNextPage, isFetchingNextPage } =
    useOnTimeMaintenanceQuery(params);

  // Every page repeats the same totals for the whole range, so the first one is enough.
  const firstPage = data?.pages[0];

  return {
    rows: flattenPages(data),
    summary: firstPage?.summary,
    allowedDelayDays: firstPage?.allowedDelayDays,
    isPending,
    isError,
    refetch,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
  };
};
