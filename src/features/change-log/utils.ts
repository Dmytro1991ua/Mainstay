import { format, isValid } from "date-fns";
import { startCase } from "lodash";

import { formatCalendarDate } from "@/shared/ui/date-picker/utils";
import { formatEnumLabel, formatMoney, formatUserName } from "@/shared/utils/formatters";

import { ACTION_LABELS, ENTITY_TYPE_LABELS, FIELD_KINDS, FIELD_LABELS } from "./config";
import {
  ALL_OPTION_VALUE,
  DATE_ONLY_PATTERN,
  DELETED_ACCOUNT_SUFFIX,
  EMPTY_VALUE,
  HIDDEN_VALUE_TEXT,
  SYSTEM_ACTOR_LABEL,
} from "./constants";

import type { ChangeLogAction, ChangeLogEntityType, ChangeLogEntry } from "./api/change-log-api";
import type { ChangeValue, FieldChangeFlag, FieldKind } from "./types";

const DATE_PATTERN = "MMM d, yyyy";
const DATE_TIME_PATTERN = "MMM d, yyyy, h:mm a";

const toText = (text: string): ChangeValue => ({ type: "text", text });

const formatDateValue = (value: string, pattern: string): string => {
  const date = new Date(value);

  return isValid(date) ? format(date, pattern) : value;
};

const formatScalar = (kind: FieldKind, value: unknown): ChangeValue => {
  switch (kind) {
    case "secret":
      return toText(HIDDEN_VALUE_TEXT);
    case "user":
    case "asset":
    case "task":
    case "meter":
      return typeof value === "string"
        ? { type: "reference", kind, id: value }
        : toText(String(value));
    case "enum":
      return toText(typeof value === "string" ? formatEnumLabel(value) : String(value));
    case "date":
      return toText(
        typeof value === "string" ? formatDateValue(value, DATE_PATTERN) : String(value),
      );
    case "calendarDate":
      // A day without a time is stored as midnight UTC: read the day, not the instant.
      return toText(
        typeof value === "string" && DATE_ONLY_PATTERN.test(value.slice(0, 10))
          ? formatCalendarDate(value)
          : String(value),
      );
    case "datetime":
      return toText(
        typeof value === "string" ? formatDateValue(value, DATE_TIME_PATTERN) : String(value),
      );
    case "money":
      return toText(
        typeof value === "string" || typeof value === "number" ? formatMoney(value) : String(value),
      );
    case "number":
      return toText(typeof value === "number" ? value.toLocaleString("en-US") : String(value));
    case "boolean":
      return toText(typeof value === "boolean" ? (value ? "Yes" : "No") : String(value));
    case "text":
      return toText(String(value));
    default: {
      const unhandled: never = kind;
      return unhandled;
    }
  }
};

const toPlainText = (value: ChangeValue): string => (value.type === "text" ? value.text : value.id);

export const getFieldLabel = (field: string): string => FIELD_LABELS[field] ?? startCase(field);

export const isSecretField = (field: string): boolean => FIELD_KINDS[field] === "secret";

export const formatChangeValue = (field: string, value: unknown): ChangeValue => {
  if (value === null || value === undefined) return toText(EMPTY_VALUE);

  const kind = FIELD_KINDS[field] ?? "text";

  if (Array.isArray(value)) {
    return toText(value.map((item) => toPlainText(formatScalar(kind, item))).join(", "));
  }

  return formatScalar(kind, value);
};

type FieldChange = ChangeLogEntry["changes"][number];

/** Only what the entry's own tag does not say: a plain change, create or delete gets no flag. */
export const getFieldChangeFlag = (
  action: ChangeLogAction,
  { oldValue, newValue }: FieldChange,
): FieldChangeFlag | null => {
  if (action !== "UPDATE") return null;

  const hadValue = oldValue !== null && oldValue !== undefined;
  const hasValue = newValue !== null && newValue !== undefined;
  if (hadValue === hasValue) return null;

  return hasValue ? "ADDED" : "CLEARED";
};

export const formatEntryTime = (iso: string): string => format(new Date(iso), DATE_TIME_PATTERN);

/** What to show for a field: the old value, the new one, or both, depending on the action. */
export const getFieldChangeValues = (
  action: ChangeLogAction,
  { field, oldValue, newValue }: FieldChange,
): { before?: ChangeValue; after?: ChangeValue } => {
  // The server hides a password, so old and new would both read "hidden": show it once.
  if (isSecretField(field)) return { after: formatChangeValue(field, newValue ?? oldValue) };

  const before = formatChangeValue(field, oldValue);
  const after = formatChangeValue(field, newValue);

  switch (action) {
    case "CREATE":
      return { after };
    case "DELETE":
      return { before };
    case "UPDATE":
      return { before, after };
    default: {
      const unhandled: never = action;
      return unhandled;
    }
  }
};

/** No user id and no name is a system change; a name without an id is a deleted account. */
export const getActorLabel = ({
  userId,
  userName,
}: Pick<ChangeLogEntry, "userId" | "userName">) => {
  if (userName === null) return SYSTEM_ACTOR_LABEL;

  const displayName = formatUserName(userName);

  return userId === null ? `${displayName} ${DELETED_ACCOUNT_SUFFIX}` : displayName;
};

type FilterOption = { label: string; value: string };

const withAllOption = (allLabel: string, options: FilterOption[]): FilterOption[] => [
  { label: allLabel, value: ALL_OPTION_VALUE },
  ...options,
];

export const getActionFilterOptions = (actions: ChangeLogAction[] = []) =>
  withAllOption(
    "All actions",
    actions.map((action) => ({ label: ACTION_LABELS[action], value: action })),
  );

export const getEntityTypeFilterOptions = (entityTypes: ChangeLogEntityType[] = []) =>
  withAllOption(
    "All records",
    entityTypes.map((entityType) => ({ label: ENTITY_TYPE_LABELS[entityType], value: entityType })),
  );

export const getUserFilterOptions = (users: { id: string; userName: string }[] = []) =>
  withAllOption(
    "All people",
    users.map(({ id, userName }) => ({ label: formatUserName(userName), value: id })),
  );
