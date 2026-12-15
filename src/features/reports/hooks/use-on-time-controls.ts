import { useState } from "react";

import type { DateRange } from "@/shared/ui/date-picker";

import { ON_TIME_PAGE_SIZE } from "../config";
import { getDefaultOnTimeRange, toApiDate } from "../utils";

import type { OnTimeGrouping, OnTimeParams } from "../api/reports.api";

export const useOnTimeControls = () => {
  const [range, setRange] = useState<DateRange | undefined>(getDefaultOnTimeRange);
  const [groupBy, setGroupBy] = useState<OnTimeGrouping>("asset");

  const params: OnTimeParams = {
    from: range?.from && toApiDate(range.from),
    to: range?.to && toApiDate(range.to),
    groupBy,
    limit: ON_TIME_PAGE_SIZE,
  };

  return { range, setRange, groupBy, setGroupBy, params };
};
