import { useState } from "react";

import { getApiErrorMessage, isOutdatedRecordError } from "@/shared/lib/api-error";
import { toast } from "@/shared/ui/toast";

import { useCancelTask } from "./use-tasks";

import type { Task } from "../api/tasks.api";

export const useTaskCancel = () => {
  const cancelMutation = useCancelTask();

  const [cancelTarget, setCancelTarget] = useState<Task | null>(null);

  const openCancel = (task: Task) => setCancelTarget(task);
  const closeCancel = () => setCancelTarget(null);

  /** Whether the dialog is finished with, so the typed reason can be dropped. */
  const handleCancel = async (cancellationReason: string) => {
    if (!cancelTarget) return false;

    const { title, id } = cancelTarget;

    try {
      await cancelMutation.mutateAsync({ id, data: { reason: cancellationReason } });

      toast.success("Task cancelled", { description: `"${title}" has been cancelled.` });

      closeCancel();

      return true;
    } catch (error) {
      toast.error("Failed to cancel task", { description: getApiErrorMessage(error) });

      if (!isOutdatedRecordError(error)) return false;

      // Someone else closed or deleted the task: there is nothing left to cancel.
      closeCancel();

      return true;
    }
  };

  return {
    cancelTarget,
    openCancel,
    closeCancel,
    handleCancel,
    isCancelling: cancelMutation.isPending,
  };
};
