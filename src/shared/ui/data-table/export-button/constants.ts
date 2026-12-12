export const HEADER_COLUMNS_TO_IGNORE = new Set(["select", "actions"]);
export const ROW_CELLS_TO_IGNORE = new Set([...HEADER_COLUMNS_TO_IGNORE, "select"]);

export const EXCEL_FORMULA_START_CHARACTERS = new Set(["=", "+", "-", "@", "\t", "\r"]);
export const EXCEL_TEXT_PREFIX = "'";
export const NUMERIC_TEXT_PATTERN = /^[+-]?\d+(\.\d+)?$/;

export const CSV_FILE_TYPE = "text/csv;charset=utf-8";
export const CSV_BYTE_ORDER_MARK = "\uFEFF";
export const CSV_SEPARATOR_LINE = "sep=,";
export const DOWNLOAD_URL_LIFETIME_MS = 40_000;
