import { useId, useState } from "react";

import type { ChangeLogEntry } from "../api/change-log-api";

export const useChangeLogEntry = ({ changes }: Pick<ChangeLogEntry, "changes">) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const panelId = useId();
  const summaryId = useId();

  return {
    panelId,
    summaryId,
    changeCount: changes.length,
    canExpand: changes.length > 0,
    isExpanded,
    toggleExpanded: () => setIsExpanded((current) => !current),
  };
};
