import { ChevronRight } from "lucide-react";

import { cn } from "@/shared/lib/utils";
import { formatTimeAgo } from "@/shared/utils/formatters";

import {
  ACTION_BADGE_CLASS,
  ACTION_LABELS,
  CHANGE_GRID_CLASS,
  ENTITY_TYPE_LABELS,
} from "../config";
import { useChangeLogEntry } from "../hooks/use-change-log-entry";
import { formatEntryTime, getActorLabel, getFieldChangeFlag } from "../utils";

import { ChangeFieldRow } from "./ChangeFieldRow";
import { EntityName } from "./EntityName";

import type { ChangeLogEntry } from "../api/change-log-api";

type ChangeLogEntryRowProps = {
  entry: ChangeLogEntry;
  isRecordDeleted: boolean;
};

export const ChangeLogEntryRow = ({ entry, isRecordDeleted }: ChangeLogEntryRowProps) => {
  const { action, entityType, entityId, entityLabel, createdAt, changes } = entry;
  const { panelId, summaryId, changeCount, canExpand, isExpanded, toggleExpanded } =
    useChangeLogEntry(entry);
  const hasFlags = changes.some((change) => getFieldChangeFlag(action, change) !== null);

  return (
    <article className="border-b border-border last:border-b-0">
      {/* The toggle button covers the header; the name, actor and time sit above it. */}
      <div
        className={cn(
          "relative flex items-center gap-3 px-4 py-3",
          canExpand && "transition-colors hover:bg-border/30",
        )}
      >
        <ChevronRight
          aria-hidden
          className={cn(
            "size-4 shrink-0 text-text-3 transition-transform",
            isExpanded && "rotate-90",
            !canExpand && "invisible",
          )}
        />
        <div id={summaryId} className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span
              className={cn(
                "rounded-md px-1.5 py-0.5 text-[11px] font-semibold",
                ACTION_BADGE_CLASS[action],
              )}
            >
              {ACTION_LABELS[action]}
            </span>
            <span className="text-[11px] font-semibold tracking-wide text-text-3 uppercase">
              {ENTITY_TYPE_LABELS[entityType]}
            </span>
            <span className="min-w-0 text-sm font-medium text-text wrap-anywhere [&>*]:relative [&>*]:z-10">
              <EntityName
                action={action}
                entityType={entityType}
                entityId={entityId}
                entityLabel={entityLabel}
                isRecordDeleted={isRecordDeleted}
              />
            </span>
          </div>
          <p className="relative z-10 mt-0.5 w-fit text-[12px] text-text-3">
            {getActorLabel(entry)} ·{" "}
            <time dateTime={createdAt} title={new Date(createdAt).toLocaleString()}>
              {formatTimeAgo(createdAt)}
            </time>
          </p>
        </div>
        <div className="shrink-0 text-right text-[12px] text-text-3">
          <p className="hidden sm:block">{formatEntryTime(createdAt)}</p>
          <p>{changeCount === 1 ? "1 change" : `${changeCount} changes`}</p>
        </div>
        {canExpand ? (
          <button
            type="button"
            onClick={toggleExpanded}
            aria-expanded={isExpanded}
            aria-controls={panelId}
            aria-labelledby={summaryId}
            // The app's global outline sits outside the element, where the list would clip it.
            className="absolute inset-0 cursor-pointer focus-visible:-outline-offset-2!"
          />
        ) : null}
      </div>
      {canExpand && isExpanded ? (
        <div id={panelId} className="border-t border-border/60 px-4 pt-2 pb-3 sm:pl-11">
          <div
            aria-hidden
            className={cn(
              CHANGE_GRID_CLASS,
              "hidden border-b border-border/60 pb-1.5 text-[11px] font-semibold tracking-wide text-text-3 uppercase",
            )}
          >
            <span>Field</span>
            <span>Old value</span>
            <span>New value</span>
            <span>{hasFlags ? "Action" : null}</span>
          </div>
          <ul className="divide-y divide-border/60">
            {changes.map((change) => (
              <ChangeFieldRow key={change.field} action={action} change={change} />
            ))}
          </ul>
        </div>
      ) : null}
    </article>
  );
};
