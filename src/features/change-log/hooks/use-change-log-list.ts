import { useId } from "react";

import { useChangeLog } from "./use-change-log";

import type { ChangeLogFilters } from "../api/change-log-api";

export const useChangeLogList = (filters: ChangeLogFilters) => {
  const uid = useId().replaceAll(":", "");

  return { scrollId: `change-log-scroll-${uid}`, ...useChangeLog(filters) };
};
