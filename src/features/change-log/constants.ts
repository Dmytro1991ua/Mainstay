export const CHANGE_LOG_QUERY_KEY = "change-log";
export const CHANGE_LOG_FILTERS_QUERY_KEY = "change-log-filters";

export const EMPTY_VALUE = "—";
export const HIDDEN_VALUE_TEXT = "Hidden";

/** An entry with more field changes than this starts collapsed. */
export const COLLAPSED_CHANGE_COUNT = 3;
export const SYSTEM_ACTOR_LABEL = "System";
export const DELETED_ACCOUNT_SUFFIX = "(account deleted)";

export const PAGE_TITLE = "Change log";
export const PAGE_SUBTITLE = "Who changed what, and when";
// Mirrors what the server leaves out on purpose, so a missing change is not a surprise.
export const NOT_RECORDED_NOTE =
  "Not recorded: reorders, stock used by tasks or received on reorders, meters, notification settings and photo uploads.";

/** Without a date range in the URL the log shows this many days. */
export const DEFAULT_RANGE_DAYS = 30;
export const ALL_OPTION_VALUE = "ALL";
/** A plain calendar date, as the server and the address bar carry it. */
export const DATE_ONLY_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
