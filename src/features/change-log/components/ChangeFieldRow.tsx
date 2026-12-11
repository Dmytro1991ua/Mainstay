import { cn } from "@/shared/lib/utils";

import { CHANGE_GRID_CLASS, FIELD_CHANGE_CLASS, FIELD_CHANGE_LABELS } from "../config";
import { EMPTY_VALUE } from "../constants";
import { getFieldChangeFlag, getFieldChangeValues, getFieldLabel } from "../utils";

import { ChangeValueView } from "./ChangeValueView";

import type { ChangeLogAction, ChangeLogEntry } from "../api/change-log-api";
import type { ChangeValue } from "../types";

type ValueCellProps = {
  label: string;
  value: ChangeValue | undefined;
  className?: string;
};

const ValueCell = ({ label, value, className }: ValueCellProps) => (
  <div className={cn("min-w-0 gap-2 wrap-anywhere", value ? "flex" : "hidden sm:block", className)}>
    <span className="w-8 shrink-0 text-text-3 sm:sr-only">{label}</span>
    {value ? <ChangeValueView value={value} /> : <span className="text-text-3">{EMPTY_VALUE}</span>}
  </div>
);

type ChangeFieldRowProps = {
  action: ChangeLogAction;
  change: ChangeLogEntry["changes"][number];
};

export const ChangeFieldRow = ({ action, change }: ChangeFieldRowProps) => {
  const { before, after } = getFieldChangeValues(action, change);
  const flag = getFieldChangeFlag(action, change);

  return (
    <li className={cn(CHANGE_GRID_CLASS, "flex flex-col gap-0.5 py-2 text-[13px]")}>
      <div className="flex items-center justify-between gap-2 sm:contents">
        <div className="font-medium text-text">{getFieldLabel(change.field)}</div>
        <div className={cn("text-[12px] sm:order-last", flag ? FIELD_CHANGE_CLASS[flag] : null)}>
          {flag ? FIELD_CHANGE_LABELS[flag] : null}
        </div>
      </div>
      <ValueCell label="Old" value={before} className={after ? "text-text-3" : "text-text"} />
      <ValueCell label="New" value={after} className="font-medium text-text" />
    </li>
  );
};
