import { useEffect, useId, useRef } from "react";

import { useChangeLog } from "./use-change-log";

import type { ChangeLogFilters } from "../api/change-log-api";

export const useChangeLogList = (filters: ChangeLogFilters) => {
  const uid = useId().replaceAll(":", "");
  const scrollId = `change-log-scroll-${uid}`;
  const list = useChangeLog(filters);
  const { entries, hasNextPage, fetchNextPage, isFetchNextPageError } = list;
  const firstNewIndexRef = useRef<number | null>(null);

  const loadMore = () => {
    firstNewIndexRef.current = entries.length;
    void fetchNextPage();
  };

  const filtersKey = JSON.stringify(filters);

  // A new filter or a failed page makes the saved index stale. Runs before the focus effect.
  useEffect(() => {
    firstNewIndexRef.current = null;
  }, [filtersKey, isFetchNextPageError]);

  useEffect(() => {
    const firstNewIndex = firstNewIndexRef.current;
    if (firstNewIndex === null || entries.length <= firstNewIndex) return;
    firstNewIndexRef.current = null;
    if (hasNextPage) return;

    // The button disappears with the last page; move focus to the first new entry.
    const firstNewEntry = document.getElementById(scrollId)?.querySelectorAll("article")[
      firstNewIndex
    ];
    (
      firstNewEntry?.querySelector<HTMLElement>("button") ??
      firstNewEntry?.querySelector<HTMLElement>("a")
    )?.focus();
  }, [entries.length, hasNextPage, scrollId]);

  return { scrollId, loadMore, ...list };
};
