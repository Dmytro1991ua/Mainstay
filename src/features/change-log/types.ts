import type { ChangeLogFilters } from "./api/change-log-api";

export type ReferenceKind = "user" | "asset" | "task" | "meter";

export type FieldKind =
  | ReferenceKind
  | "text"
  | "enum"
  | "date"
  | "calendarDate"
  | "datetime"
  | "money"
  | "number"
  | "boolean"
  | "secret";

/** A value ready to show: plain text, or a record the screen can turn into a name or a link. */
export type ChangeValue =
  | { type: "text"; text: string }
  | { type: "reference"; kind: ReferenceKind; id: string };

export type OnSetChangeLogSearch = (
  updater: (previous: ChangeLogFilters) => ChangeLogFilters,
) => void;
