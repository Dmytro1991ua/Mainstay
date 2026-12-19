import { cn } from "@/shared/lib/utils";
import { FormField } from "@/shared/ui/form-field";
import { FormSheet, FormSheetFooter } from "@/shared/ui/sheet";

import { SUPPLIER_FORM_FIELDS } from "../config";

import type { SheetMode } from "../types";
import type { SupplierFormValues } from "../validation";
import type { UseFormReturn } from "react-hook-form";

type SupplierFormSheetProps = {
  sheetMode: SheetMode | null;
  form: UseFormReturn<SupplierFormValues>;
  onSave: (e?: React.BaseSyntheticEvent) => Promise<void>;
  onClose: () => void;
  isSaving: boolean;
};

export const SupplierFormSheet = ({
  sheetMode,
  form,
  onSave,
  onClose,
  isSaving,
}: SupplierFormSheetProps) => {
  // React Compiler caches this render by the `errors` object, which setError changes in place, so
  // the server's "name already exists" error never showed. Opt out until the form reads errors safely.
  "use no memo";

  const {
    register,
    formState: { errors },
  } = form;

  const isAdd = sheetMode?.type !== "edit";

  return (
    <FormSheet
      title={isAdd ? "Add supplier" : "Edit supplier"}
      open={sheetMode !== null}
      onClose={onClose}
      footer={
        <FormSheetFooter
          onSave={onSave}
          isSaving={isSaving}
          saveLabel={isAdd ? "Add supplier" : "Save changes"}
        />
      }
    >
      <div className="flex flex-col gap-3">
        {SUPPLIER_FORM_FIELDS.map((field) => (
          <FormField
            key={field.name}
            id={`supplier-${field.name}`}
            label={field.label}
            type={field.type}
            placeholder={field.placeholder}
            registration={register(field.name)}
            error={errors[field.name]}
          />
        ))}
        <FormField id="supplier-notes" label="Notes" error={errors.notes}>
          <textarea
            id="supplier-notes"
            {...register("notes")}
            placeholder="e.g. Delivers Tuesdays and Thursdays"
            rows={3}
            className={cn(
              "w-full resize-none rounded-lg border border-input bg-transparent px-2.5 py-2 text-sm text-text transition-colors placeholder:text-muted-foreground outline-none",
              "focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50",
              "disabled:cursor-not-allowed disabled:bg-input/50 disabled:opacity-50",
              "dark:bg-input/30 dark:disabled:bg-input/80",
            )}
          />
        </FormField>
      </div>
    </FormSheet>
  );
};
