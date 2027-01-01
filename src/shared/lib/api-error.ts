import { isAxiosError } from "axios";

type ApiErrorPropertyShape = {
  code: string;
  message: string;
  fieldErrors?: Record<string, string[]>;
};
type ApiErrorBody = {
  success: false;
  error: ApiErrorPropertyShape;
};

const DEFAULT_ERROR_MESSAGE = "Something went wrong. Please try again.";

// "reorderQuantity" -> "Reorder quantity"
const toFieldLabel = (field: string): string => {
  const words = field.replace(/([A-Z])/g, " $1").toLowerCase();

  return words.charAt(0).toUpperCase() + words.slice(1);
};

// A validation failure only says "Validation failed"; the reason is per field.
const describeFieldErrors = (fieldErrors: Record<string, string[]>): string =>
  Object.entries(fieldErrors)
    .map(([field, messages]) => `${toFieldLabel(field)}: ${messages.join(", ")}`)
    .join(". ");

export const getApiErrorMessage = (error: unknown, fallback = DEFAULT_ERROR_MESSAGE): string => {
  if (isAxiosError<ApiErrorBody>(error)) {
    const body = error.response?.data?.error;
    const fieldDetails = describeFieldErrors(body?.fieldErrors ?? {});

    return fieldDetails || (body?.message ?? fallback);
  }

  return fallback;
};

export const getApiErrorStatus = (error: unknown): number | undefined =>
  isAxiosError(error) ? error.response?.status : undefined;

// The server sends this (403) for a deactivated user on any request. A 403 is also used for role
// errors, so the text is the only way to tell them apart.
const ACCOUNT_DEACTIVATED_MESSAGE = "Your account has been deactivated";

export const isAccountDeactivatedError = (error: unknown): boolean =>
  getApiErrorStatus(error) === 403 && getApiErrorMessage(error, "") === ACCOUNT_DEACTIVATED_MESSAGE;

/** Refused because the record moved on or is gone, so what is on screen is out of date. */
export const isOutdatedRecordError = (error: unknown): boolean => {
  const status = getApiErrorStatus(error);

  return status === 404 || status === 409;
};
