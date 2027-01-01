const WHOLE_NUMBER = /^\d+$/;

/** The typed text as a whole number of 1 or more, or `null` while it is anything else. */
export const parsePositiveInteger = (value: string): number | null => {
  const parsed = Number(value);

  return WHOLE_NUMBER.test(value) && Number.isSafeInteger(parsed) && parsed >= 1 ? parsed : null;
};
