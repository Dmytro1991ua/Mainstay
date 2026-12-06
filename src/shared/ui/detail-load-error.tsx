import { AlertTriangle, RotateCcw } from "lucide-react";

import { getApiErrorMessage, getApiErrorStatus } from "@/shared/lib/api-error";

import { Button } from "./button";
import { DetailShell } from "./detail-shell";
import { EmptyState } from "./empty-state";

// A GET by id has nothing else to validate, so 400 means the id in the URL is malformed.
const MISSING_RECORD_STATUSES = new Set([400, 404]);

type DetailLoadErrorProps = {
  backTo: string;
  /** Lowercase noun for the record, e.g. "item". */
  recordName: string;
  error: unknown;
  onRetry: () => void;
};

const getDetailErrorText = (recordName: string, error: unknown) => {
  const status = getApiErrorStatus(error);

  if (status !== undefined && MISSING_RECORD_STATUSES.has(status)) {
    return {
      title: `${recordName.charAt(0).toUpperCase()}${recordName.slice(1)} not found`,
      description: `This ${recordName} may have been deleted or doesn't exist.`,
    };
  }

  return {
    title: `Couldn't load ${recordName}`,
    description: getApiErrorMessage(error, "The server didn't respond."),
  };
};

export const DetailLoadError = ({ backTo, recordName, error, onRetry }: DetailLoadErrorProps) => {
  const { title, description } = getDetailErrorText(recordName, error);

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4">
      <DetailShell backTo={backTo} title={title} fields={[]} />
      <div className="flex flex-1 items-center justify-center rounded-xl border border-border bg-panel p-6 shadow-card">
        <EmptyState
          icon={AlertTriangle}
          message={title}
          description={description}
          variant="red"
          action={
            <Button onClick={onRetry}>
              <RotateCcw className="size-3.5" />
              Retry
            </Button>
          }
        />
      </div>
    </div>
  );
};
