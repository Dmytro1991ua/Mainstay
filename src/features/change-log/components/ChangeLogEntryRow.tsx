import { cn } from "@/shared/lib/utils";
import { formatTimeAgo } from "@/shared/utils/formatters";

import { ACTION_BADGE_CLASS, ACTION_LABELS, ENTITY_TYPE_LABELS } from "../config";
import { useChangeLogEntry } from "../hooks/use-change-log-entry";
import { getActorLabel } from "../utils";

import { ChangeFieldRow } from "./ChangeFieldRow";
import { EntityName } from "./EntityName";

import type { ChangeLogEntry } from "../api/change-log-api";

type ChangeLogEntryRowProps = {
  entry: ChangeLogEntry;
  isRecordDeleted: boolean;
};

export const ChangeLogEntryRow = ({ entry, isRecordDeleted }: ChangeLogEntryRowProps) => {
  const { action, entityType, entityId, entityLabel, createdAt, changes } = entry;
  const { visibleChanges, hiddenCount, canCollapse, isExpanded, toggleExpanded } =
    useChangeLogEntry(entry);

  return (
    <article className="border-b border-border px-4 py-3.5 last:border-b-0">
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
        <span className="min-w-0 text-sm font-medium text-text wrap-anywhere">
          <EntityName
            action={action}
            entityType={entityType}
            entityId={entityId}
            entityLabel={entityLabel}
            isRecordDeleted={isRecordDeleted}
          />
        </span>
      </div>
      <p className="mt-0.5 text-[12px] text-text-3">
        {getActorLabel(entry)} ·{" "}
        <time dateTime={createdAt} title={new Date(createdAt).toLocaleString()}>
          {formatTimeAgo(createdAt)}
        </time>
      </p>
      {changes.length > 0 ? (
        <dl className="mt-2 divide-y divide-border/60">
          {visibleChanges.map((change) => (
            <ChangeFieldRow key={change.field} action={action} change={change} />
          ))}
        </dl>
      ) : null}
      {canCollapse ? (
        <button
          type="button"
          onClick={toggleExpanded}
          aria-expanded={isExpanded}
          className="mt-1 text-[12px] font-medium text-accent hover:underline"
        >
          {isExpanded ? "Show less" : `Show ${hiddenCount} more`}
        </button>
      ) : null}
    </article>
  );
};
