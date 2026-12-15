import { cn } from "@/shared/lib/utils";

import { OnTimeRate } from "../components/OnTimeRate";
import { ON_TIME_GROUPING_LABELS } from "../config";
import { getOnTimeRowName } from "../utils";

import type { OnTimeFigures, OnTimeGrouping, OnTimeRow } from "../api/reports.api";
import type { ColumnDef } from "@tanstack/react-table";

type CountColumn = {
  id: keyof Omit<OnTimeFigures, "onTimePercent">;
  header: string;
  nonZeroClassName?: string;
};

const COUNT_COLUMNS: CountColumn[] = [
  { id: "onTime", header: "On time" },
  { id: "late", header: "Late", nonZeroClassName: "text-amber" },
  { id: "missed", header: "Missed", nonZeroClassName: "text-red" },
  { id: "stillOpen", header: "Still open" },
];

export const useOnTimeColumns = (groupBy: OnTimeGrouping): ColumnDef<OnTimeRow>[] => [
  {
    id: "name",
    // The display name, not the raw null, so the CSV export shows "Unassigned" too.
    accessorFn: (row) => getOnTimeRowName(row, groupBy),
    header: ON_TIME_GROUPING_LABELS[groupBy].column,
    size: 260,
    cell: ({ row }) => (
      <span className={cn("font-medium", row.original.name == null && "italic text-text-3")}>
        {getOnTimeRowName(row.original, groupBy)}
      </span>
    ),
  },
  {
    id: "onTimePercent",
    accessorKey: "onTimePercent",
    header: "On-time rate",
    size: 180,
    cell: ({ row }) => <OnTimeRate percent={row.original.onTimePercent} />,
  },
  ...COUNT_COLUMNS.map<ColumnDef<OnTimeRow>>(({ id, header, nonZeroClassName }) => ({
    id,
    accessorKey: id,
    header,
    size: 110,
    cell: ({ row }) => {
      const count = row.original[id];

      return (
        <span className={cn("tabular-nums text-text-2", count > 0 && nonZeroClassName)}>
          {count}
        </span>
      );
    },
  })),
];
