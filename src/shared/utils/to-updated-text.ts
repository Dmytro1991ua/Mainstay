/**
 * Optional text for an update: an emptied field is sent as "" so it gets cleared, while one that
 * never had a value is left out, so the change history records nothing.
 */
export const toUpdatedText = (
  value: string | undefined,
  previous: string | null | undefined,
): string | undefined => value || (previous ? "" : undefined);
