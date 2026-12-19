import { zodResolver } from "@hookform/resolvers/zod";
import { toNumber as _toNumber } from "lodash";
import { useState } from "react";

import { useFormState } from "@/shared/hooks/use-form-state";
import { getApiErrorMessage } from "@/shared/lib/api-error";
import { toast } from "@/shared/ui/toast";

import { getSupplierIdChange } from "../utils";
import { FORM_DEFAULTS, inventoryFormSchema, type InventoryFormValues } from "../validation";

import { useCreateInventory, useUpdateInventory } from "./use-inventory";

import type { CreateInventoryItemInput, InventoryItem } from "../api/inventory.api";
import type { SheetMode } from "../types";

export const useInventoryForm = () => {
  const [sheetMode, setSheetMode] = useState<SheetMode | null>(null);

  const createMutation = useCreateInventory();
  const updateMutation = useUpdateInventory();

  const closeModal = () => setSheetMode(null);

  const { formState: form, onReset: closeSheet } = useFormState({
    initialValues: FORM_DEFAULTS,
    resolver: zodResolver(inventoryFormSchema),
    onCloseModal: closeModal,
  });

  const openAdd = () => {
    form.reset(FORM_DEFAULTS);

    setSheetMode({ type: "add" });
  };

  const openEdit = (item: InventoryItem) => {
    form.reset({
      name: item.name,
      serialNumber: item.serialNumber,
      category: item.category,
      quantity: String(item.quantity),
      minStockLevel: String(item.minStockLevel),
      reorderPoint: item.reorderPoint == null ? "" : String(item.reorderPoint),
      reorderQuantity: item.reorderQuantity == null ? "" : String(item.reorderQuantity),
      supplierId: item.supplierId ?? "",
      unitCost: item.unitCost ?? "",
    });
    setSheetMode({ type: "edit", item });
  };

  const saveAdd = async (values: InventoryFormValues) => {
    try {
      await createMutation.mutateAsync({
        name: values.name,
        serialNumber: values.serialNumber,
        category: values.category as CreateInventoryItemInput["category"],
        quantity: _toNumber(values.quantity),
        minStockLevel: _toNumber(values.minStockLevel),
        reorderPoint: values.reorderPoint === "" ? undefined : _toNumber(values.reorderPoint),
        reorderQuantity:
          values.reorderQuantity === "" ? undefined : _toNumber(values.reorderQuantity),
        supplierId: values.supplierId || undefined,
        unitCost: values.unitCost || undefined,
      });

      toast.success("Item added", { description: `"${values.name}" was added to inventory.` });

      closeSheet();
    } catch (err) {
      toast.error("Failed to add item", { description: getApiErrorMessage(err) });
    }
  };

  const saveEdit = async (values: InventoryFormValues, item: InventoryItem) => {
    try {
      await updateMutation.mutateAsync({
        id: item.id,
        data: {
          name: values.name,
          category: values.category as CreateInventoryItemInput["category"],
          quantity: _toNumber(values.quantity),
          minStockLevel: _toNumber(values.minStockLevel),
          // "" clears the field on update (server accepts null).
          reorderPoint: values.reorderPoint === "" ? null : _toNumber(values.reorderPoint),
          reorderQuantity: values.reorderQuantity === "" ? null : _toNumber(values.reorderQuantity),
          ...getSupplierIdChange(values.supplierId, item.supplierId),
          unitCost: values.unitCost || null,
        },
      });

      toast.success("Item updated", { description: `"${values.name}" was saved.` });

      closeSheet();
    } catch (e) {
      toast.error("Failed to update item", { description: getApiErrorMessage(e) });
    }
  };

  const handleSave = form.handleSubmit(async (values) => {
    if (!sheetMode) return;

    if (sheetMode.type === "add") {
      await saveAdd(values);
    } else {
      await saveEdit(values, sheetMode.item);
    }
  });

  return {
    sheetMode,
    form,
    openAdd,
    openEdit,
    closeSheet,
    handleSave,
    isSaving: createMutation.isPending || updateMutation.isPending,
  };
};
