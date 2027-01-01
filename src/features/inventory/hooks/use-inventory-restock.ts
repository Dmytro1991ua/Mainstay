import { useState } from "react";

import { getApiErrorMessage } from "@/shared/lib/api-error";
import { toast } from "@/shared/ui/toast";
import { parsePositiveInteger } from "@/shared/utils/parse-positive-integer";

import { useRestockInventory } from "./use-inventory";

import type { InventoryItem } from "../api/inventory.api";

export const useInventoryRestock = () => {
  const restockMutation = useRestockInventory();
  const [restockTarget, setRestockTarget] = useState<InventoryItem | null>(null);
  const [quantityToAdd, setQuantityToAdd] = useState("1");

  const openRestock = (item: InventoryItem) => {
    setRestockTarget(item);
    setQuantityToAdd("1");
  };

  const closeRestock = () => setRestockTarget(null);

  const handleRestock = async () => {
    const quantity = parsePositiveInteger(quantityToAdd);

    if (!restockTarget || quantity === null) return;

    const { name, id } = restockTarget;

    try {
      await restockMutation.mutateAsync({ id, quantityToAdd: quantity });

      toast.success("Item restocked", {
        description: `Added ${quantity} unit${quantity !== 1 ? "s" : ""} to "${name}".`,
      });
    } catch (error) {
      toast.error("Failed to restock item", { description: getApiErrorMessage(error) });
    }

    closeRestock();
  };

  return {
    restockTarget,
    quantityToAdd,
    setQuantityToAdd,
    openRestock,
    closeRestock,
    handleRestock,
    isRestocking: restockMutation.isPending,
  };
};
