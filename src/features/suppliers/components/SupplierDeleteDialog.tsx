import { AlertTriangle } from "lucide-react";

import { ConfirmDialog } from "@/shared/ui/dialog";

import type { Supplier } from "../api/suppliers.api";

type SupplierDeleteDialogProps = {
  target: Supplier | null;
  onConfirm: () => Promise<void>;
  onClose: () => void;
  isDeleting: boolean;
};

export const SupplierDeleteDialog = ({
  target,
  onConfirm,
  onClose,
  isDeleting,
}: SupplierDeleteDialogProps) => (
  <ConfirmDialog
    open={target !== null}
    title="Delete supplier"
    description={
      <>
        <strong className="font-medium text-text">&ldquo;{target?.name}&rdquo;</strong> will be
        permanently removed. A supplier used by stock items can&apos;t be deleted: deactivate it
        instead. This cannot be undone.
      </>
    }
    icon={<AlertTriangle className="size-5 text-red" />}
    confirmLabel={isDeleting ? "Deleting…" : "Delete"}
    variant="destructive"
    onConfirm={onConfirm}
    onClose={onClose}
  />
);
