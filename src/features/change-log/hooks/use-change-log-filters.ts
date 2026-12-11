import { endOfDay, parseISO, startOfDay, subDays } from "date-fns";

import { toApiDate } from "@/features/reports/utils";
import type { DateRange } from "@/shared/ui/date-picker";

import { DEFAULT_RANGE_DAYS } from "../constants";

import type { ChangeLogFilters } from "../api/change-log-api";
import type { OnSetChangeLogSearch } from "../types";

export const useChangeLogFilters = (
  search: ChangeLogFilters,
  onSetSearch: OnSetChangeLogSearch,
) => {
  const hasDateRange = Boolean(search.from ?? search.to);

  const update = (patch: Partial<ChangeLogFilters>) =>
    onSetSearch((previous) => ({ ...previous, ...patch }));

  return {
    search,
    // What the server is asked for: the picked range, or the default window when none is picked.
    // The server reads a plain date as a UTC day, but the rows show local times, so a day is sent
    // as the exact moments it starts and ends in the viewer's time zone.
    queryFilters: hasDateRange
      ? {
          ...search,
          from: search.from ? startOfDay(parseISO(search.from)).toISOString() : undefined,
          to: search.to ? endOfDay(parseISO(search.to)).toISOString() : undefined,
        }
      : { ...search, from: startOfDay(subDays(new Date(), DEFAULT_RANGE_DAYS)).toISOString() },
    range: hasDateRange
      ? {
          from: search.from ? parseISO(search.from) : undefined,
          to: search.to ? parseISO(search.to) : undefined,
        }
      : undefined,
    hasActiveFilters: Object.values(search).some(Boolean),
    setAction: (action: ChangeLogFilters["action"]) => update({ action }),
    setEntityType: (entityType: ChangeLogFilters["entityType"]) => update({ entityType }),
    setUserId: (userId: ChangeLogFilters["userId"]) => update({ userId }),
    setRange: (range: DateRange | undefined) =>
      update({
        from: range?.from ? toApiDate(range.from) : undefined,
        to: range?.to ? toApiDate(range.to) : undefined,
      }),
    clearFilters: () => onSetSearch(() => ({})),
  };
};
