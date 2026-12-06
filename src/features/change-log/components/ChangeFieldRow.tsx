import { ArrowRight } from "lucide-react";

import { getFieldChangeValues, getFieldLabel } from "../utils";

import { ChangeValueView } from "./ChangeValueView";

import type { ChangeLogAction, ChangeLogEntry } from "../api/change-log-api";

type ChangeFieldRowProps = {
  action: ChangeLogAction;
  change: ChangeLogEntry["changes"][number];
};

export const ChangeFieldRow = ({ action, change }: ChangeFieldRowProps) => {
  const { before, after } = getFieldChangeValues(action, change);

  return (
    <div className="flex flex-col gap-0.5 py-1.5 text-[13px] sm:flex-row sm:gap-4">
      <dt className="shrink-0 text-text-3 sm:w-40">{getFieldLabel(change.field)}</dt>
      <dd className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-0.5 text-text wrap-anywhere">
        {before ? (
          <span className={after ? "text-text-3" : undefined}>
            <ChangeValueView value={before} />
          </span>
        ) : null}
        {before && after ? (
          <ArrowRight className="size-3 shrink-0 text-text-3" aria-label="to" />
        ) : null}
        {after ? (
          <span className="font-medium">
            <ChangeValueView value={after} />
          </span>
        ) : null}
      </dd>
    </div>
  );
};
