import { useEffect, useRef } from "react";

type UseLoadAllPagesOptions = {
  isActive: boolean;
  loadedCount: number;
  hasNextPage: boolean;
  fetchNextPage?: () => unknown;
};

/**
 * A search that filters on the client only finds what is loaded, so while one is active this keeps
 * asking for the next page. A request that added nothing failed, and is not repeated.
 */
export const useLoadAllPages = ({
  isActive,
  loadedCount,
  hasNextPage,
  fetchNextPage,
}: UseLoadAllPagesOptions) => {
  const requestedAtCountRef = useRef<number | null>(null);

  useEffect(() => {
    if (!isActive) {
      requestedAtCountRef.current = null;
      return;
    }

    if (!hasNextPage || requestedAtCountRef.current === loadedCount) return;

    requestedAtCountRef.current = loadedCount;
    fetchNextPage?.();
  }, [isActive, loadedCount, hasNextPage, fetchNextPage]);
};
