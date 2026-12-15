import { format, parseISO, subDays, subMonths, subWeeks } from "date-fns";

import type { TableUrlState } from "@/shared/ui/data-table";
import type { DateRange } from "@/shared/ui/date-picker";

import {
  ON_TIME_FAIR_MIN_PERCENT,
  ON_TIME_GOOD_MIN_PERCENT,
  ON_TIME_GROUPING_LABELS,
  ON_TIME_GROUPING_OPTIONS,
} from "./config";

import type {
  OnTimeFigures,
  OnTimeGrouping,
  OnTimeRow,
  ReliabilityListParams,
  ReliabilitySortBy,
  TechnicianListParams,
  TechnicianSortBy,
  ThroughputGranularity,
} from "./api/reports.api";
import type { OnTimeTone } from "./types";

const DEFAULT_RANGE_WEEKS = 12;
const DEFAULT_SPEND_RANGE_MONTHS = 12;
const DEFAULT_ON_TIME_RANGE_DAYS = 90;

export const getDefaultRange = (): DateRange => ({
  from: subWeeks(new Date(), DEFAULT_RANGE_WEEKS),
  to: new Date(),
});

export const getDefaultSpendRange = (): DateRange => ({
  from: subMonths(new Date(), DEFAULT_SPEND_RANGE_MONTHS),
  to: new Date(),
});

export const getDefaultOnTimeRange = (): DateRange => ({
  from: subDays(new Date(), DEFAULT_ON_TIME_RANGE_DAYS),
  to: new Date(),
});

const compactMoneyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  notation: "compact",
  minimumFractionDigits: 0,
  maximumFractionDigits: 1,
});

/** "$9.8K": the short form for chart axes. */
export const formatCompactMoney = (value: number): string => compactMoneyFormatter.format(value);

/** A breakdown bar's width as a percent of the largest row, with a sliver kept for any non-zero row. */
export const getBarPercent = (value: number, max: number): number => {
  if (value <= 0 || max <= 0) return 0;

  return Math.max(2, Math.round((value / max) * 100));
};

/**
 * A picked day as a plain date ("2026-10-29"). The server reads a plain `to` as "through the end of
 * that day"; a UTC timestamp from toISOString() would shift by the user's offset and cut the day off.
 */
export const toApiDate = (date: Date): string => format(date, "yyyy-MM-dd");

export const formatBucketLabel = (bucket: string, groupBy: ThroughputGranularity): string => {
  // Buckets are UTC boundaries (…T00:00:00.000Z). Parse the date part as a local
  // date so format() doesn't shift the label back a day/month west of UTC.
  const date = parseISO(bucket.slice(0, 10));

  return groupBy === "month" ? format(date, "MMM yyyy") : format(date, "MMM d");
};

export const formatCompletionRate = (rate: number | null): string =>
  rate == null ? "—" : `${Math.round(rate * 100)}%`;

export const formatDays = (days: number | null): string =>
  days == null ? "—" : `${days.toFixed(1)}d`;

export const formatCount = (count: number): string => count.toLocaleString("en-US");

const percentFormatter = new Intl.NumberFormat("en-US", { maximumFractionDigits: 1 });

export const formatOnTimePercent = (percent: number | null): string =>
  percent == null ? "—" : `${percentFormatter.format(percent)}%`;

export const isOnTimeGrouping = (value: string): value is OnTimeGrouping =>
  ON_TIME_GROUPING_OPTIONS.some((option) => option.value === value);

export const getOnTimeTone = (percent: number | null): OnTimeTone => {
  if (percent == null) return "unrated";
  if (percent >= ON_TIME_GOOD_MIN_PERCENT) return "good";
  if (percent >= ON_TIME_FAIR_MIN_PERCENT) return "fair";

  return "poor";
};

export const formatOnTimeRule = (allowedDelayDays: number): string =>
  `Done within ${allowedDelayDays} ${allowedDelayDays === 1 ? "day" : "days"} of the due day`;

export const countRatedTasks = ({ onTime, late, missed }: OnTimeFigures): number =>
  onTime + late + missed;

export const hasScheduledTasks = (figures: OnTimeFigures): boolean =>
  countRatedTasks(figures) + figures.stillOpen > 0;

export const getOnTimeRowName = (row: OnTimeRow, groupBy: OnTimeGrouping): string =>
  row.name ?? ON_TIME_GROUPING_LABELS[groupBy].ungrouped;

export const buildReliabilityParams = (
  tableState: TableUrlState,
  search: string | undefined,
): ReliabilityListParams => {
  const [activeSort] = tableState.sorting ?? [];
  // Default to most-worked-first (desc) when the user hasn't chosen a sort.
  const sortOrder = !activeSort || activeSort.desc ? "desc" : "asc";

  return {
    search: search || undefined,
    status: tableState.filters?.status?.[0],
    category: tableState.filters?.category?.[0],
    sortBy: (activeSort?.id as ReliabilitySortBy) ?? "totalTasks",
    sortOrder,
    limit: 25,
  };
};

export const buildTechnicianParams = (
  tableState: TableUrlState,
  search: string | undefined,
): TechnicianListParams => {
  const [activeSort] = tableState.sorting ?? [];
  // Default to busiest-first (openTasks desc) when the user hasn't chosen a sort.
  const sortOrder = !activeSort || activeSort.desc ? "desc" : "asc";

  return {
    search: search || undefined,
    sortBy: (activeSort?.id as TechnicianSortBy) ?? "openTasks",
    sortOrder,
    limit: 25,
  };
};
