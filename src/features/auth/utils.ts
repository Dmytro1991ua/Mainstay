const PROBE_ORIGIN = "https://app.invalid";

// Backslashes and control characters are read by browsers as part of another host's address.
const UNSAFE_PATH_CHARACTERS = /[\\\p{Cc}]/u;

/** Whether a redirect taken from the address bar stays on this site. */
export const isOwnSitePath = (path: string): boolean =>
  path.startsWith("/") &&
  !UNSAFE_PATH_CHARACTERS.test(path) &&
  new URL(path, PROBE_ORIGIN).origin === PROBE_ORIGIN;
