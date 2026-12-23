import { AlertTriangle, Plus, RotateCcw, Truck } from "lucide-react";

import { Button } from "@/shared/ui/button";
import { DataTable } from "@/shared/ui/data-table";
import type { OnSetTableState, TableUrlState } from "@/shared/ui/data-table";
import { EmptyState } from "@/shared/ui/empty-state";

import { SUPPLIER_FILTER_CONFIG } from "../config";
import { useSupplierColumns } from "../hooks/use-supplier-columns";
import { useSupplierDelete } from "../hooks/use-supplier-delete";
import { useSupplierForm } from "../hooks/use-supplier-form";
import { useSupplierStatus } from "../hooks/use-supplier-status";
import { useSuppliersData } from "../hooks/use-suppliers-data";

import { SupplierDeleteDialog } from "./SupplierDeleteDialog";
import { SupplierFormSheet } from "./SupplierFormSheet";

type SuppliersTableProps = {
  tableState: TableUrlState;
  onSetTableState: OnSetTableState;
};

export const SuppliersTable = ({ tableState, onSetTableState }: SuppliersTableProps) => {
  const {
    suppliers,
    isLoading,
    isError,
    refetch,
    canManage,
    canDelete,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
  } = useSuppliersData(tableState);
  const { openEdit, openAdd, form, isSaving, handleSave, sheetMode, closeSheet } =
    useSupplierForm();
  const { isDeleting, openDelete, deleteTarget, handleDelete, closeDelete } = useSupplierDelete();
  const { deactivate, reactivate, updatingSupplierId } = useSupplierStatus();

  const columns = useSupplierColumns({
    canManage,
    canDelete,
    onEdit: openEdit,
    onDelete: openDelete,
    onDeactivate: deactivate,
    onReactivate: reactivate,
    updatingSupplierId,
  });

  const isFiltered = Boolean(tableState.search) || Boolean(tableState.filters?.status?.length);

  return (
    <>
      <DataTable
        tableId="suppliers"
        columns={columns}
        data={suppliers}
        isPending={isLoading}
        isError={isError}
        hasNextPage={hasNextPage}
        fetchNextPage={fetchNextPage}
        isFetchingNextPage={isFetchingNextPage}
        searchPlaceholder="Search name, contact or email…"
        filterConfig={SUPPLIER_FILTER_CONFIG}
        actions={
          canManage ? (
            <Button onClick={openAdd} disabled={isError}>
              <Plus />
              Add supplier
            </Button>
          ) : null
        }
        emptyState={
          <EmptyState
            icon={Truck}
            message="No suppliers found"
            description={
              isFiltered
                ? "Try adjusting your search or filters."
                : "Suppliers appear here once they're added."
            }
          />
        }
        errorState={
          <EmptyState
            icon={AlertTriangle}
            message="Couldn't load suppliers"
            description="The server didn't respond."
            variant="red"
            action={
              <Button onClick={() => refetch()}>
                <RotateCcw className="size-3.5" />
                Retry
              </Button>
            }
          />
        }
        getRowId={(row) => row.id}
        tableState={tableState}
        onSetTableState={onSetTableState}
        exportFilename="suppliers"
      />
      <SupplierFormSheet
        sheetMode={sheetMode}
        form={form}
        onSave={handleSave}
        onClose={closeSheet}
        isSaving={isSaving}
      />
      <SupplierDeleteDialog
        target={deleteTarget}
        onConfirm={handleDelete}
        onClose={closeDelete}
        isDeleting={isDeleting}
      />
    </>
  );
};
