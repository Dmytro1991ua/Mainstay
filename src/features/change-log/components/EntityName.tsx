import { Link } from "@tanstack/react-router";

import { formatUserName } from "@/shared/utils/formatters";

import { ENTITY_TYPE_LABELS } from "../config";

import type { ChangeLogEntry } from "../api/change-log-api";

const LINK_CLASS = "text-accent hover:underline";

type EntityNameProps = Pick<
  ChangeLogEntry,
  "action" | "entityType" | "entityId" | "entityLabel"
> & {
  /** A newer entry in the log shows this record was deleted, so its page is gone. */
  isRecordDeleted: boolean;
};

/** The record's name, linking to its page while it still exists and has one. */
export const EntityName = ({
  action,
  entityType,
  entityId,
  entityLabel,
  isRecordDeleted,
}: EntityNameProps) => {
  const label = entityLabel ?? ENTITY_TYPE_LABELS[entityType];
  // The server keeps a user's raw user name as the label.
  const name = entityType === "USER" && entityLabel ? formatUserName(entityLabel) : label;

  if (action === "DELETE" || isRecordDeleted) return <span>{name}</span>;

  switch (entityType) {
    case "ASSET":
      return (
        <Link to="/assets/$assetId" params={{ assetId: entityId }} className={LINK_CLASS}>
          {name}
        </Link>
      );
    case "TASK":
      return (
        <Link to="/tasks/$taskId" params={{ taskId: entityId }} className={LINK_CLASS}>
          {name}
        </Link>
      );
    case "INVENTORY_ITEM":
      return (
        <Link to="/inventory/$itemId" params={{ itemId: entityId }} className={LINK_CLASS}>
          {name}
        </Link>
      );
    case "USER":
      return (
        <Link to="/users/$userId" params={{ userId: entityId }} className={LINK_CLASS}>
          {name}
        </Link>
      );
    case "RECURRING_TASK":
      return (
        <Link
          to="/recurring-tasks/$scheduleId"
          params={{ scheduleId: entityId }}
          className={LINK_CLASS}
        >
          {name}
        </Link>
      );
    // Downtime, time entries and suppliers have no page of their own.
    case "ASSET_DOWNTIME":
    case "TASK_TIME_ENTRY":
    case "SUPPLIER":
      return <span>{name}</span>;
    default: {
      const unhandled: never = entityType;
      return unhandled;
    }
  }
};
