import type { ChangeLogFilters } from "./api/change-log-api";

export type ReferenceKind = "user" | "asset" | "task" | "meter" | "supplier";

/** An update that set an empty field or emptied a filled one. */
export type FieldChangeFlag = "ADDED" | "CLEARED";

export type FieldKind =
  | ReferenceKind
  | "text"
  | "enum"
  | "calendarDate"
  | "datetime"
  | "money"
  | "number"
  | "boolean"
  | "userName"
  | "secret";

/** A value ready to show: plain text, or a record the screen can turn into a name or a link. */
export type ChangeValue =
  | { type: "text"; text: string }
  | { type: "reference"; kind: ReferenceKind; id: string };

export type OnSetChangeLogSearch = (
  updater: (previous: ChangeLogFilters) => ChangeLogFilters,
) => void;
