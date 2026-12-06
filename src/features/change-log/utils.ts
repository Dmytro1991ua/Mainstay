import { format, isValid } from "date-fns";
import { startCase } from "lodash";

import { formatEnumLabel, formatMoney } from "@/shared/utils/formatters";

import { FIELD_KINDS, FIELD_LABELS } from "./config";
import { EMPTY_VALUE, HIDDEN_VALUE_TEXT } from "./constants";

import type { ChangeValue, FieldKind } from "./types";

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
