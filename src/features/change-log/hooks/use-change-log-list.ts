import { useEffect, useId, useRef } from "react";

import { useChangeLog } from "./use-change-log";

import type { ChangeLogFilters } from "../api/change-log-api";

export const useChangeLogList = (filters: ChangeLogFilters) => {
  const uid = useId().replaceAll(":", "");
  const scrollId = `change-log-scroll-${uid}`;
  const list = useChangeLog(filters);
  const { entries, hasNextPage, fetchNextPage } = list;
  // Where the first entry of the page the button asked for will land; scrolling sets nothing.
  const firstNewIndexRef = useRef<number | null>(null);

  const loadMore = () => {
    firstNewIndexRef.current = entries.length;
    void fetchNextPage();
  };

  useEffect(() => {
    const firstNewIndex = firstNewIndexRef.current;
    if (firstNewIndex === null || entries.length <= firstNewIndex) return;
    firstNewIndexRef.current = null;
    if (hasNextPage) return;

    // The button goes away with the last page, and keyboard focus would fall to the top of the
    // page, so it moves to the first new entry (its toggle names the whole entry).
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
