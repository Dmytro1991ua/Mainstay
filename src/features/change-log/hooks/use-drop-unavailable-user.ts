import { useEffect } from "react";

import type { ChangeLogFilterOptions } from "../api/change-log-api";

/**
 * A person in the address who the server does not offer (a stale bookmark, a deleted account)
 * would filter the log to nothing and show a blank select, so it is dropped once the choices
 * are known.
 */
export const useDropUnavailableUser = (
  userId: string | undefined,
  options: ChangeLogFilterOptions | undefined,
  onDrop: () => void,
) => {
  const isUnavailable = Boolean(
    userId && options && !options.users.some((user) => user.id === userId),
  );

  useEffect(() => {
    if (isUnavailable) onDrop();
    // onDrop is a fresh function each render; the drop only needs to run when the state flips.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isUnavailable]);
};
