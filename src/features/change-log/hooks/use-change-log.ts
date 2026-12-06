import { useQuery } from "@tanstack/react-query";

import { flattenPages, getTotal, useInfiniteQueryList } from "@/shared/hooks/use-crud";

import { getChangeLog, getChangeLogFilterOptions } from "../api/change-log-api";
import { CHANGE_LOG_FILTERS_QUERY_KEY, CHANGE_LOG_QUERY_KEY } from "../constants";

import type { ChangeLogEntry, ChangeLogFilters, ChangeLogParams } from "../api/change-log-api";

export const useChangeLog = (filters: ChangeLogFilters = {}) => {
  const query = useInfiniteQueryList<ChangeLogEntry, ChangeLogParams>(
    CHANGE_LOG_QUERY_KEY,
    { page: 1, ...filters },
    getChangeLog,
  );

  return {
    entries: flattenPages(query.data),
    total: getTotal(query.data),
    isLoading: query.isLoading,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
    hasNextPage: query.hasNextPage,
    isFetchingNextPage: query.isFetchingNextPage,
    fetchNextPage: query.fetchNextPage,
  };
};

export const useChangeLogFilterOptions = () =>
  useQuery({
    queryKey: [CHANGE_LOG_FILTERS_QUERY_KEY],
    queryFn: getChangeLogFilterOptions,
  });
