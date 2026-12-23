import { SupplierRowActions } from "../components/SupplierRowActions";
import { SupplierStatusBadge } from "../components/SupplierStatusBadge";

import type { Supplier } from "../api/suppliers.api";
import type { ColumnDef } from "@tanstack/react-table";

type UseSupplierColumnsOptions = {
  canManage: boolean;
  canDelete: boolean;
  onEdit: (supplier: Supplier) => void;
  onDelete: (supplier: Supplier) => void;
  onDeactivate: (supplier: Supplier) => void;
  onReactivate: (supplier: Supplier) => void;
  updatingSupplierId: string | undefined;
};

const renderOptional = (value: string | null) => (
  <span className="text-text-2">{value ?? "—"}</span>
);

const renderContactLink = (value: string | null, scheme: "tel" | "mailto") =>
  value ? (
    <a
      href={`${scheme}:${value}`}
      onClick={(e) => e.stopPropagation()}
      className="text-text-2 hover:text-accent hover:underline"
    >
      {value}
    </a>
  ) : (
    renderOptional(null)
  );

export const useSupplierColumns = ({
  canManage,
  canDelete,
  onEdit,
  onDelete,
  onDeactivate,
  onReactivate,
  updatingSupplierId,
}: UseSupplierColumnsOptions): ColumnDef<Supplier>[] => [
  {
    id: "name",
    accessorKey: "name",
    header: "Name",
    enableSorting: true,
    size: 240,
    cell: ({ row }) => <span className="font-medium">{row.original.name}</span>,
  },
  {
    id: "contactName",
    accessorKey: "contactName",
    header: "Contact",
    enableSorting: false,
    size: 180,
    cell: ({ row }) => renderOptional(row.original.contactName),
  },
  {
    id: "phone",
    accessorKey: "phone",
    header: "Phone",
    enableSorting: false,
    size: 150,
    cell: ({ row }) => renderContactLink(row.original.phone, "tel"),
  },
  {
    id: "email",
    accessorKey: "email",
    header: "Email",
    enableSorting: false,
    size: 230,
    cell: ({ row }) => renderContactLink(row.original.email, "mailto"),
  },
  {
    id: "itemCount",
    accessorKey: "itemCount",
    header: "Stock items",
    enableSorting: false,
    size: 110,
    cell: ({ row }) => <span className="tabular-nums text-text-2">{row.original.itemCount}</span>,
  },
  {
    id: "isActive",
    accessorFn: (supplier) => (supplier.isActive ? "Active" : "Inactive"),
    header: "Status",
    enableSorting: false,
    size: 110,
    cell: ({ row }) => <SupplierStatusBadge isActive={row.original.isActive} />,
  },
  ...(canManage
    ? ([
        {
          id: "actions",
          header: "",
          enableSorting: false,
          enableResizing: false,
          enableHiding: false,
          size: canDelete ? 112 : 80,
          cell: ({ row }) => (
            <SupplierRowActions
              supplier={row.original}
              canDelete={canDelete}
              onEdit={onEdit}
              onDelete={onDelete}
              onDeactivate={onDeactivate}
              onReactivate={onReactivate}
              isUpdatingStatus={row.original.id === updatingSupplierId}
            />
          ),
        },
      ] satisfies ColumnDef<Supplier>[])
    : []),
];
