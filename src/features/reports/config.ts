import type { ChartConfig } from "@/shared/ui/chart";

import type { OnTimeGrouping } from "./api/reports.api";
import type { OnTimeTone, ReportTab } from "./types";

export const REPORT_TABS: { key: ReportTab; label: string }[] = [
  { key: "throughput", label: "Throughput" },
  { key: "onTime", label: "On-time maintenance" },
  { key: "reliability", label: "Asset reliability" },
  { key: "technicians", label: "Technician workload" },
  { key: "spend", label: "Spend" },
];

export const PLAIN_LAYOUT_TABS: ReportTab[] = ["throughput", "onTime", "spend"];

export const ON_TIME_GROUPING_OPTIONS: { value: OnTimeGrouping; label: string }[] = [
  { value: "asset", label: "By asset" },
  { value: "technician", label: "By technician" },
];

export const ON_TIME_GROUPING_LABELS = {
  asset: { column: "Asset", ungrouped: "No asset" },
  technician: { column: "Technician", ungrouped: "Unassigned" },
} as const satisfies Record<OnTimeGrouping, { column: string; ungrouped: string }>;

export const ON_TIME_PAGE_SIZE = 25;

export const UNGROUPED_ROW_ID = "ungrouped";

export const ON_TIME_GOOD_MIN_PERCENT = 90;
export const ON_TIME_FAIR_MIN_PERCENT = 75;

export const ON_TIME_TONE_STYLES: Record<OnTimeTone, { text: string; bar: string }> = {
  good: { text: "text-green", bar: "bg-green" },
  fair: { text: "text-amber", bar: "bg-amber" },
  poor: { text: "text-red", bar: "bg-red" },
  unrated: { text: "text-text-3", bar: "bg-transparent" },
};

export const THROUGHPUT_CHART_CONFIG = {
  created: { label: "Created", color: "var(--accent)" },
  completed: { label: "Completed", color: "var(--green)" },
} satisfies ChartConfig;

export const SPEND_CHART_CONFIG = {
  spent: { label: "Spent", color: "var(--accent)" },
} satisfies ChartConfig;

export const GROUP_BY_OPTIONS = [
  { value: "day", label: "Day" },
  { value: "week", label: "Week" },
  { value: "month", label: "Month" },
];
