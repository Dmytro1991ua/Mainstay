import { useIsFetching } from "@tanstack/react-query";

import { getApiErrorMessage } from "@/shared/lib/api-error";
import { toast } from "@/shared/ui/toast";

import { SUPPLIERS_KEY, useUpdateSupplier } from "./use-suppliers";

import type { Supplier } from "../api/suppliers.api";

export const useSupplierStatus = () => {
  const updateMutation = useUpdateSupplier();
  const isListReloading = useIsFetching({ queryKey: [SUPPLIERS_KEY] }) > 0;

  const setActive = async (supplier: Supplier, isActive: boolean) => {
    try {
      await updateMutation.mutateAsync({ id: supplier.id, data: { isActive } });

      toast.success(isActive ? "Supplier reactivated" : "Supplier deactivated", {
        description: isActive
          ? `"${supplier.name}" can be picked for stock items again.`
          : `"${supplier.name}" can no longer be picked. Stock items that use it keep it.`,
      });
    } catch (error) {
      toast.error("Failed to update supplier", { description: getApiErrorMessage(error) });
    }
  };

  return {
    deactivate: (supplier: Supplier) => setActive(supplier, false),
    reactivate: (supplier: Supplier) => setActive(supplier, true),
    // Busy until the list shows the new status too; the reload starts when the save returns.
    updatingSupplierId:
      updateMutation.isPending || isListReloading ? updateMutation.variables?.id : undefined,
  };
};
