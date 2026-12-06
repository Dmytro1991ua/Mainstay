import { AlertTriangle, History, RotateCcw } from "lucide-react";
import InfiniteScroll from "react-infinite-scroll-component";

import { Button } from "@/shared/ui/button";
import { EmptyState } from "@/shared/ui/empty-state";

import { SKELETON_KEYS } from "../config";
import { useChangeLogList } from "../hooks/use-change-log-list";

import { ChangeLogEntryRow } from "./ChangeLogEntryRow";
import { ChangeLogEntrySkeleton } from "./ChangeLogEntrySkeleton";

export const ChangeLogList = () => {
  const { scrollId, entries, isLoading, isError, refetch, hasNextPage, fetchNextPage } =
    useChangeLogList();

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
    return (
      <EmptyState
        icon={History}
        message="No changes recorded"
        description="Changes made from now on will show up here."
      />
    );
  }

  return (
    <div
      id={scrollId}
      className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto rounded-xl border border-border bg-panel short:h-80 short:flex-none"
    >
      <InfiniteScroll
        dataLength={entries.length}
        next={fetchNextPage}
        hasMore={hasNextPage ?? false}
        loader={<ChangeLogEntrySkeleton />}
        scrollableTarget={scrollId}
        style={{ overflow: "visible" }}
      >
        {entries.map((entry) => (
          <ChangeLogEntryRow key={entry.id} entry={entry} />
        ))}
      </InfiniteScroll>
    </div>
  );
};
