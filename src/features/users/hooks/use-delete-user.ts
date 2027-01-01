import { useState } from "react";

import { useMutation } from "@/shared/hooks/use-crud";
import { getApiErrorMessage, isOutdatedRecordError } from "@/shared/lib/api-error";
import { toast } from "@/shared/ui/toast";

import { deleteUser } from "../api/users-api";

import type { UserTableRow } from "./use-users";

const USERS_KEY = "users";

export const useDeleteUser = () => {
  const mutation = useMutation(USERS_KEY, deleteUser);

  const [deleteTarget, setDeleteTarget] = useState<UserTableRow | null>(null);

  const openDelete = (row: UserTableRow) => setDeleteTarget(row);
  const closeDialog = () => setDeleteTarget(null);

  const confirmDelete = async () => {
    if (!deleteTarget) return;

    try {
      await mutation.mutateAsync(deleteTarget.id);

      toast.success("User deleted");

      closeDialog();
    } catch (error) {
      toast.error("Failed to delete user", { description: getApiErrorMessage(error) });

      if (isOutdatedRecordError(error)) closeDialog();
    }
  };

  return {
    deleteTarget,
    openDelete,
    closeDialog,
    confirmDelete,
    isDeleting: mutation.isPending,
  };
};
