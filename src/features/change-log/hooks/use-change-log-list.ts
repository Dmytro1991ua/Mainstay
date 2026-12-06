import { useId } from "react";

import { useChangeLog } from "./use-change-log";

export const useChangeLogList = () => {
  const uid = useId().replaceAll(":", "");

  return { scrollId: `change-log-scroll-${uid}`, ...useChangeLog() };
};
