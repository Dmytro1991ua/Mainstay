import { useState } from "react";

import { COLLAPSED_CHANGE_COUNT } from "../constants";

import type { ChangeLogEntry } from "../api/change-log-api";

export const useChangeLogEntry = ({ changes }: Pick<ChangeLogEntry, "changes">) => {
  const [isExpanded, setIsExpanded] = useState(false);

  const visibleChanges = isExpanded ? changes : changes.slice(0, COLLAPSED_CHANGE_COUNT);

  return {
    visibleChanges,
    hiddenCount: changes.length - visibleChanges.length,
    canCollapse: changes.length > COLLAPSED_CHANGE_COUNT,
    isExpanded,
    toggleExpanded: () => setIsExpanded((current) => !current),
  };
};
