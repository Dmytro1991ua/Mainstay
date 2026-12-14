import { Link } from "@tanstack/react-router";
import { AlertTriangle, CalendarClock, RotateCcw } from "lucide-react";

import { Button } from "@/shared/ui/button";
import { DataTable } from "@/shared/ui/data-table";
import type { OnSetTableState, TableUrlState } from "@/shared/ui/data-table";
import { DatePicker } from "@/shared/ui/date-picker";
import { EmptyState } from "@/shared/ui/empty-state";
import { Select } from "@/shared/ui/select";
import { Skeleton } from "@/shared/ui/skeleton";

import { ON_TIME_GROUPING_OPTIONS, UNGROUPED_ROW_ID } from "../config";
import { useOnTimeColumns } from "../hooks/use-on-time-columns";
import { useOnTimeControls } from "../hooks/use-on-time-controls";
import { useOnTimeMaintenanceData } from "../hooks/use-on-time-maintenance-data";
import { formatOnTimeRule, hasScheduledTasks, isOnTimeGrouping } from "../utils";

import { OnTimeSummaryCards } from "./OnTimeSummaryCards";

const SUMMARY_SKELETON_KEYS = ["s1", "s2", "s3", "s4", "s5"];

type OnTimeMaintenanceReportProps = {
  tableState: TableUrlState;
  onSetTableState: OnSetTableState;
};

export const OnTimeMaintenanceReport = ({
  tableState,
  onSetTableState,
}: OnTimeMaintenanceReportProps) => {
  const { range, setRange, groupBy, setGroupBy, params } = useOnTimeControls();
  const {
    rows,
    summary,
    allowedDelayDays,
    isPending,
    isError,
    refetch,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
  } = useOnTimeMaintenanceData(params);
  const columns = useOnTimeColumns(groupBy);

  const errorState = (
    <EmptyState
      icon={AlertTriangle}
      message="Couldn't load on-time maintenance"
      description="The server didn't respond."
      variant="red"
      action={
        <Button onClick={() => refetch()}>
          <RotateCcw className="size-3.5" />
          Retry
        </Button>
      }
    />
  );

  const renderContent = () => {
    if (isPending) {
      return (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-5">
          {SUMMARY_SKELETON_KEYS.map((key) => (
            <Skeleton key={key} className="h-24 w-full rounded-xl" />
          ))}
        </div>
      );
    }

    if (!summary || allowedDelayDays === undefined) {
      return errorState;
    }

    if (!hasScheduledTasks(summary)) {
      return (
        <div className="rounded-xl border border-border bg-panel p-5 shadow-card">
          <EmptyState
            icon={CalendarClock}
            message="No scheduled maintenance in this range"
            description="Only tasks created by recurring schedules count. Widen the date range, or set up a schedule."
            action={
              <Button variant="outline" asChild>
                <Link to="/recurring-tasks">Open recurring tasks</Link>
              </Button>
            }
          />
        </div>
      );
    }

    return (
      <>
        <OnTimeSummaryCards summary={summary} allowedDelayDays={allowedDelayDays} />
        <p className="-mt-1 text-xs text-text-3">
          {formatOnTimeRule(allowedDelayDays)} counts as on time. Days are in UTC.
          {groupBy === "technician" ? " Tasks count for whoever they're assigned to now." : null}
        </p>
        <div className="flex min-h-96 flex-1 flex-col max-sm:min-h-[max(24rem,85dvh)] rounded-xl border border-border bg-panel p-4 shadow-card sm:p-6">
          <DataTable
            tableId="on-time-maintenance"
            columns={columns}
            data={rows}
            isError={isError}
            hasNextPage={hasNextPage}
            fetchNextPage={fetchNextPage}
            isFetchingNextPage={isFetchingNextPage}
            errorState={errorState}
            getRowId={(row) => row.id ?? UNGROUPED_ROW_ID}
            tableState={tableState}
            onSetTableState={onSetTableState}
            exportFilename={`on-time-maintenance-by-${groupBy}`}
            enableSorting={false}
            hideSearch
          />
        </div>
      </>
    );
  };

  return (
    <div className="flex flex-1 flex-col gap-4 min-h-0">
      <div className="flex flex-wrap items-center gap-3">
        <div className="w-full sm:w-64">
          <DatePicker
            mode="range"
            selected={range}
            onSelect={setRange}
            placeholder="Pick a date range"
          />
        </div>
        <div className="w-full sm:w-44">
          <Select
            options={ON_TIME_GROUPING_OPTIONS}
            value={groupBy}
            onValueChange={(value) => {
              if (isOnTimeGrouping(value)) setGroupBy(value);
            }}
          />
        </div>
      </div>
      {renderContent()}
    </div>
  );
};
