// One leading slash only: "//host" is the address of another site.
const SINGLE_SLASH_START = /^\/(?!\/)/;

// Backslashes and control characters are read by browsers as part of another host's address.
const UNSAFE_PATH_CHARACTERS = /[\\\p{Cc}]/u;

/** Whether a redirect taken from the address bar stays on this site. */
export const isOwnSitePath = (path: string): boolean =>
  SINGLE_SLASH_START.test(path) && !UNSAFE_PATH_CHARACTERS.test(path);
