const REFRESH_LOCK_NAME = "mainstay:token-refresh";

/** Set on every refresh request, so a hanging one can't keep the other tabs waiting forever. */
export const REFRESH_TIMEOUT_MS = 30_000;

/**
 * Runs one token refresh at a time across all tabs. Tabs share the refresh cookie and each refresh
 * replaces it, so two at once send the same token twice; the server reads that as a stolen token
 * and ends every session.
 */
export const withRefreshLock = async <TResult>(
  refresh: () => Promise<TResult>,
): Promise<TResult> =>
  "locks" in navigator ? navigator.locks.request(REFRESH_LOCK_NAME, refresh) : refresh();
