import { useState } from "react";

import { getApiErrorMessage } from "@/shared/lib/api-error";
import { toast } from "@/shared/ui/toast";

import { useDeleteSupplier } from "./use-suppliers";

import type { Supplier } from "../api/suppliers.api";

export const useSupplierDelete = () => {
  const deleteMutation = useDeleteSupplier();

  const [deleteTarget, setDeleteTarget] = useState<Supplier | null>(null);

  const openDelete = (supplier: Supplier) => setDeleteTarget(supplier);

  const closeDelete = () => setDeleteTarget(null);

  const handleDelete = async () => {
    if (!deleteTarget) return;

    const { name, id } = deleteTarget;

    await deleteMutation.mutateAsync(id, {
      onSuccess: () => {
        toast.success("Supplier deleted", { description: `"${name}" was removed.` });
        closeDelete();
      },
      // A supplier still used by stock items is refused; the server says to deactivate it instead.
      onError: (error) => {
        toast.error("Failed to delete supplier", { description: getApiErrorMessage(error) });
        closeDelete();
      },
    });
  };

  return {
    deleteTarget,
    openDelete,
    closeDelete,
    handleDelete,
    isDeleting: deleteMutation.isPending,
  };
};
