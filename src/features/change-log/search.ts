import { z } from "zod";

import { ACTION_LABELS, ENTITY_TYPE_LABELS } from "./config";
import { DATE_ONLY_PATTERN } from "./constants";

import type { ChangeLogAction, ChangeLogEntityType, ChangeLogFilters } from "./api/change-log-api";

export const isChangeLogAction = (value: unknown): value is ChangeLogAction =>
  typeof value === "string" && Object.hasOwn(ACTION_LABELS, value);

export const isChangeLogEntityType = (value: unknown): value is ChangeLogEntityType =>
  typeof value === "string" && Object.hasOwn(ENTITY_TYPE_LABELS, value);

// A value the server would refuse (an old bookmark, a typo) is dropped, not sent.
const searchSchema = z.object({
  action: z.custom<ChangeLogAction>(isChangeLogAction).optional().catch(undefined),
  entityType: z.custom<ChangeLogEntityType>(isChangeLogEntityType).optional().catch(undefined),
  userId: z.uuid().optional().catch(undefined),
  from: z.string().regex(DATE_ONLY_PATTERN).optional().catch(undefined),
  to: z.string().regex(DATE_ONLY_PATTERN).optional().catch(undefined),
});

export const validateChangeLogSearch = (raw: Record<string, unknown>): ChangeLogFilters => {
  const search = searchSchema.parse(raw);

  // The server refuses a range that ends before it starts; typed by hand, it means the other way round.
  return search.from && search.to && search.from > search.to
    ? { ...search, from: search.to, to: search.from }
    : search;
};
