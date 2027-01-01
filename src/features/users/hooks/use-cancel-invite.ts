import { useState } from "react";

import { useMutation } from "@/shared/hooks/use-crud";
import { getApiErrorMessage, isOutdatedRecordError } from "@/shared/lib/api-error";
import { toast } from "@/shared/ui/toast";

import { cancelInvite } from "../api/users-api";

import type { UserTableRow } from "./use-users";

const USERS_KEY = "users";

export const useCancelInvite = () => {
  const mutation = useMutation(USERS_KEY, cancelInvite);

  const [cancelTarget, setCancelTarget] = useState<UserTableRow | null>(null);

  const openCancel = (row: UserTableRow) => setCancelTarget(row);
  const closeDialog = () => setCancelTarget(null);

  const confirmCancel = async () => {
    if (!cancelTarget) return;

    try {
      await mutation.mutateAsync(cancelTarget.id);

      toast.success("Invite cancelled");

      closeDialog();
    } catch (error) {
      toast.error("Failed to cancel invite", { description: getApiErrorMessage(error) });

      if (isOutdatedRecordError(error)) closeDialog();
    }
  };

  return {
    cancelTarget,
    openCancel,
    closeDialog,
    confirmCancel,
    isCancelling: mutation.isPending,
  };
};
