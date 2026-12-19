import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";

import { useFormState } from "@/shared/hooks/use-form-state";
import { getApiErrorMessage, getApiErrorStatus } from "@/shared/lib/api-error";
import { toast } from "@/shared/ui/toast";

import { toCreateSupplierInput, toSupplierFormValues, toUpdateSupplierInput } from "../utils";
import { FORM_DEFAULTS, supplierFormSchema, type SupplierFormValues } from "../validation";

import { useCreateSupplier, useUpdateSupplier } from "./use-suppliers";

import type { Supplier } from "../api/suppliers.api";
import type { SheetMode } from "../types";

const CONFLICT_STATUS = 409;

export const useSupplierForm = () => {
  const [sheetMode, setSheetMode] = useState<SheetMode | null>(null);

  const createMutation = useCreateSupplier();
  const updateMutation = useUpdateSupplier();

  const closeModal = () => setSheetMode(null);

  const { formState: form, onReset: closeSheet } = useFormState({
    initialValues: FORM_DEFAULTS,
    resolver: zodResolver(supplierFormSchema),
    onCloseModal: closeModal,
  });

  const openAdd = () => {
    form.reset(FORM_DEFAULTS);

    setSheetMode({ type: "add" });
  };

  const openEdit = (supplier: Supplier) => {
    form.reset(toSupplierFormValues(supplier));
    setSheetMode({ type: "edit", supplier });
  };

  // A 409 on save always means the name is taken (case and spacing ignored).
  const handleSaveError = (error: unknown, failureTitle: string) => {
    if (getApiErrorStatus(error) === CONFLICT_STATUS) {
      form.setError("name", { message: getApiErrorMessage(error) });
    } else {
      toast.error(failureTitle, { description: getApiErrorMessage(error) });
    }
  };

  const saveAdd = async (values: SupplierFormValues) => {
    try {
      await createMutation.mutateAsync(toCreateSupplierInput(values));

      toast.success("Supplier added", { description: `"${values.name}" was added.` });

      closeSheet();
    } catch (error) {
      handleSaveError(error, "Failed to add supplier");
    }
  };

  const saveEdit = async (values: SupplierFormValues, id: string) => {
    try {
      await updateMutation.mutateAsync({ id, data: toUpdateSupplierInput(values) });

      toast.success("Supplier updated", { description: `"${values.name}" was saved.` });

      closeSheet();
    } catch (error) {
      handleSaveError(error, "Failed to update supplier");
    }
  };

  const handleSave = form.handleSubmit(async (values) => {
    if (!sheetMode) return;

    if (sheetMode.type === "add") {
      await saveAdd(values);
    } else {
      await saveEdit(values, sheetMode.supplier.id);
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
