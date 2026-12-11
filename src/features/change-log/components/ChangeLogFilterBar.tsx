import { DatePicker } from "@/shared/ui/date-picker";
import { Select } from "@/shared/ui/select";

import { ALL_OPTION_VALUE } from "../constants";
import { useChangeLogFilterOptions } from "../hooks/use-change-log";
import { useDropUnavailableUser } from "../hooks/use-drop-unavailable-user";
import { isChangeLogAction, isChangeLogEntityType } from "../search";
import { getActionFilterOptions, getEntityTypeFilterOptions, getUserFilterOptions } from "../utils";

import type { useChangeLogFilters } from "../hooks/use-change-log-filters";

type ChangeLogFilterBarProps = {
  filters: ReturnType<typeof useChangeLogFilters>;
};

// Two short selects share a phone row; the people select is wider and takes its own.
const HALF_SELECT_WIDTH_CLASS = "w-[calc(50%-0.375rem)] sm:w-44";
const FULL_SELECT_WIDTH_CLASS = "w-full sm:w-44";

export const ChangeLogFilterBar = ({ filters }: ChangeLogFilterBarProps) => {
  const { search, range, hasActiveFilters, setRange, setAction, setEntityType, setUserId } =
    filters;
  const { data: options } = useChangeLogFilterOptions();
  useDropUnavailableUser(search.userId, options, () => setUserId(undefined));

  return (
    <div className="flex flex-wrap items-center gap-3">
      <div className="w-full sm:w-64">
        <DatePicker mode="range" selected={range} onSelect={setRange} placeholder="Last 30 days" />
      </div>
      <div className={HALF_SELECT_WIDTH_CLASS}>
        <Select
          options={getActionFilterOptions(options?.actions)}
          value={search.action ?? ALL_OPTION_VALUE}
          onValueChange={(value) => setAction(isChangeLogAction(value) ? value : undefined)}
          disabled={!options}
        />
      </div>
      <div className={HALF_SELECT_WIDTH_CLASS}>
        <Select
          options={getEntityTypeFilterOptions(options?.entityTypes)}
          value={search.entityType ?? ALL_OPTION_VALUE}
          onValueChange={(value) => setEntityType(isChangeLogEntityType(value) ? value : undefined)}
          disabled={!options}
        />
      </div>
      <div className={FULL_SELECT_WIDTH_CLASS}>
        <Select
          options={getUserFilterOptions(options?.users)}
          value={search.userId ?? ALL_OPTION_VALUE}
          onValueChange={(value) => setUserId(value === ALL_OPTION_VALUE ? undefined : value)}
          disabled={!options}
        />
      </div>
      {hasActiveFilters ? (
        <button
          type="button"
          onClick={filters.clearFilters}
          className="text-[13px] font-medium text-accent hover:underline"
        >
          Clear filters
        </button>
      ) : null}
    </div>
  );
};
