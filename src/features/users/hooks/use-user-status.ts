import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";

import { useMutation } from "@/shared/hooks/use-crud";
import { getApiErrorMessage, isOutdatedRecordError } from "@/shared/lib/api-error";
import { toast } from "@/shared/ui/toast";

import { updateUserStatus } from "../api/users-api";

import { invalidateReleasedWork } from "./invalidate-released-work";

import type { UserTableRow } from "./use-users";

const USERS_KEY = "users";

export const useUserStatus = () => {
  const queryClient = useQueryClient();

  const mutation = useMutation(
    USERS_KEY,
    ({ id, status }: { id: string; status: "ACTIVE" | "INACTIVE" }) => updateUserStatus(id, status),
  );

  const [deactivateTarget, setDeactivateTarget] = useState<UserTableRow | null>(null);

  const openDeactivate = (row: UserTableRow) => setDeactivateTarget(row);
  const closeDialog = () => setDeactivateTarget(null);

  // Another user's dialog may have been opened while this request was running.
  const closeDialogFor = (id: string) =>
    setDeactivateTarget((target) => (target?.id === id ? null : target));

  const changeStatus = async (id: string, status: "ACTIVE" | "INACTIVE") => {
    try {
      const user = await mutation.mutateAsync({ id, status });

      if (user.status === "INACTIVE") invalidateReleasedWork(queryClient);

      const label = user.status === "ACTIVE" ? "activated" : "deactivated";

      toast.success(`User ${label}`, { description: `${user.userName} is now ${label}.` });

      closeDialogFor(id);
    } catch (error) {
      toast.error("Failed to update user status", { description: getApiErrorMessage(error) });

      if (isOutdatedRecordError(error)) closeDialogFor(id);
    }
  };

  const handleActivate = (row: UserTableRow) => changeStatus(row.id, "ACTIVE");

  const confirmDeactivate = async () => {
    if (!deactivateTarget) return;

    await changeStatus(deactivateTarget.id, "INACTIVE");
  };

  return {
    deactivateTarget,
    openDeactivate,
    closeDialog,
    handleActivate,
    confirmDeactivate,
    isUpdating: mutation.isPending,
  };
};
