import { useState } from "react";

type UseHasFailedPageOptions = {
  isFetchNextPageError: boolean;
  isFetchingNextPage: boolean;
  hasNextPage: boolean;
  loadedCount: number;
};

/**
 * Whether the next page is still missing after failing to load. A background reload clears the
 * query's error without fetching that page, so the failure is remembered until the list grows.
 */
export const useHasFailedPage = ({
  isFetchNextPageError,
  isFetchingNextPage,
  hasNextPage,
  loadedCount,
}: UseHasFailedPageOptions) => {
  const [failedAtCount, setFailedAtCount] = useState<number | null>(null);

  if (isFetchNextPageError && failedAtCount !== loadedCount) setFailedAtCount(loadedCount);

  return hasNextPage && !isFetchingNextPage && failedAtCount === loadedCount;
};
