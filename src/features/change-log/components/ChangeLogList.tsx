import { AlertTriangle, History, RotateCcw } from "lucide-react";
import InfiniteScroll from "react-infinite-scroll-component";

import { Button } from "@/shared/ui/button";
import { EmptyState } from "@/shared/ui/empty-state";

import { SKELETON_KEYS } from "../config";
import { useChangeLogList } from "../hooks/use-change-log-list";

import { ChangeLogEntryRow } from "./ChangeLogEntryRow";
import { ChangeLogEntrySkeleton } from "./ChangeLogEntrySkeleton";
import { ChangeLogLoadMore } from "./ChangeLogLoadMore";

import type { ChangeLogFilters } from "../api/change-log-api";

type ChangeLogListProps = {
  filters: ChangeLogFilters;
  hasActiveFilters: boolean;
  onClearFilters: () => void;
};

export const ChangeLogList = ({
  filters,
  hasActiveFilters,
  onClearFilters,
}: ChangeLogListProps) => {
  const {
    scrollId,
    loadMore,
    entries,
    isLoading,
    isError,
    refetch,
    hasNextPage,
    isFetchingNextPage,
    isFetchNextPageError,
    fetchNextPage,
  } = useChangeLogList(filters);

  if (isLoading) {
    return (
      <div className="overflow-hidden rounded-xl border border-border bg-panel">
        {SKELETON_KEYS.map((key) => (
          <ChangeLogEntrySkeleton key={key} />
        ))}
      </div>
    );
  }

  // A failed later page or refetch keeps the entries already on screen.
  if (isError && entries.length === 0) {
    return (
      <EmptyState
        icon={AlertTriangle}
        message="Couldn't load the change log"
        description="The server didn't respond."
        variant="red"
        action={
          <Button onClick={() => refetch()}>
            <RotateCcw className="size-3.5" />
            Retry
          </Button>
        }
      />
    );
  }

  if (entries.length === 0) {
    return hasActiveFilters ? (
      <EmptyState
        icon={History}
        message="No changes match these filters"
        description="Try a wider date range or fewer filters."
        action={<Button onClick={onClearFilters}>Clear filters</Button>}
      />
    ) : (
      <EmptyState
        icon={History}
        message="No changes in the last 30 days"
        description="Pick a wider date range to look further back."
      />
    );
  }

  // Newest first, so a loaded delete entry comes before the record's older loaded entries. A
  // filter or a date range can leave the delete entry out; then the link still opens "not found".
  const deletedRecordIds = new Set(
    entries.filter(({ action }) => action === "DELETE").map(({ entityId }) => entityId),
  );

  return (
    <div
      id={scrollId}
      className="relative min-h-0 overflow-x-hidden overflow-y-auto rounded-xl border border-border bg-panel short:max-h-80 short:flex-none"
    >
      <InfiniteScroll
        dataLength={entries.length}
        next={fetchNextPage}
        hasMore={(hasNextPage ?? false) && !isFetchNextPageError}
        loader={<ChangeLogEntrySkeleton />}
        scrollableTarget={scrollId}
        style={{ overflow: "visible" }}
      >
        {entries.map((entry) => (
          <ChangeLogEntryRow
            key={entry.id}
            entry={entry}
            isRecordDeleted={deletedRecordIds.has(entry.entityId)}
          />
        ))}
      </InfiniteScroll>
      {hasNextPage ? (
        <ChangeLogLoadMore
          hasFailed={isFetchNextPageError}
          isLoading={isFetchingNextPage}
          onLoadMore={loadMore}
        />
      ) : null}
    </div>
  );
};
