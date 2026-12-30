import {
  useInfiniteQuery,
  useMutation as useRQMutation,
  useQueryClient,
  type InfiniteData,
} from "@tanstack/react-query";

import { getApiErrorStatus } from "@/shared/lib/api-error";

export type PaginatedResponse<TItem = unknown> = {
  data: TItem[];
  meta: { page: number; pages: number; total: number; limit: number };
};

type InfinitePages<TItem> = InfiniteData<PaginatedResponse<TItem>> | undefined;

/** An infinite query holds a list of pages; this joins them into one flat list of items. */
export const flattenPages = <TItem>(data: InfinitePages<TItem>): TItem[] =>
  data?.pages.flatMap((page) => page.data) ?? [];

/** The total item count reported by the server, read from the first page. */
export const getTotal = <TItem>(data: InfinitePages<TItem>): number =>
  data?.pages[0]?.meta.total ?? 0;

export const useInfiniteQueryList = <
  TItem,
  TParams extends { page?: number },
  TPage extends PaginatedResponse<TItem> = PaginatedResponse<TItem>,
>(
  queryKey: string,
  params: TParams,
  fetcher: (params: TParams & { page: number }) => Promise<TPage>,
  options?: { enabled?: boolean },
) =>
  useInfiniteQuery({
    queryKey: [queryKey, params],
    queryFn: ({ pageParam }) => fetcher({ ...params, page: pageParam }),
    initialPageParam: 1,
    getNextPageParam: (lastPage) =>
      lastPage.meta.page < lastPage.meta.pages ? lastPage.meta.page + 1 : undefined,
    enabled: options?.enabled,
  });

export const useMutation = <TData, TVariables>(
  queryKey: string,
  mutationFn: (variables: TVariables) => Promise<TData>,
  options?: { alsoInvalidate?: string[] },
) => {
  const queryClient = useQueryClient();

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: [queryKey] });
    options?.alsoInvalidate?.forEach((key) => queryClient.invalidateQueries({ queryKey: [key] }));
  };

  return useRQMutation({
    mutationFn,
    onSuccess: invalidate,
    onError: (error) => {
      const status = getApiErrorStatus(error);

      // Refused because the record moved on or is gone, so what is on screen is out of date.
      if (status === 404 || status === 409) invalidate();
    },
  });
};
