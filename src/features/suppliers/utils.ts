import type { TableUrlState } from "@/shared/ui/data-table";

import { SUPPLIER_STATUS_IS_ACTIVE, SUPPLIERS_PAGE_SIZE } from "./config";

import type {
  CreateSupplierInput,
  Supplier,
  SupplierListParams,
  UpdateSupplierInput,
} from "./api/suppliers.api";
import type { SupplierStatusFilter } from "./types";
import type { SupplierFormValues } from "./validation";

const isSupplierStatusFilter = (value: string | undefined): value is SupplierStatusFilter =>
  value !== undefined && Object.hasOwn(SUPPLIER_STATUS_IS_ACTIVE, value);

export const buildSupplierParams = (
  tableState: TableUrlState,
  search: string | undefined,
): SupplierListParams => {
  const [activeSort] = tableState.sorting ?? [];
  const status = tableState.filters?.status?.[0];

  return {
    search: search || undefined,
    isActive: isSupplierStatusFilter(status) ? SUPPLIER_STATUS_IS_ACTIVE[status] : undefined,
    sortBy: "name",
    sortOrder: activeSort?.id === "name" && activeSort.desc ? "desc" : "asc",
    limit: SUPPLIERS_PAGE_SIZE,
  };
};

export const toSupplierFormValues = (supplier: Supplier): SupplierFormValues => ({
  name: supplier.name,
  contactName: supplier.contactName ?? "",
  phone: supplier.phone ?? "",
  email: supplier.email ?? "",
  notes: supplier.notes ?? "",
});

// The server refuses empty strings: an empty field is left out on create and cleared on update.
export const toCreateSupplierInput = (values: SupplierFormValues): CreateSupplierInput => ({
  name: values.name,
  contactName: values.contactName || undefined,
  phone: values.phone || undefined,
  email: values.email || undefined,
  notes: values.notes || undefined,
});

export const toUpdateSupplierInput = (values: SupplierFormValues): UpdateSupplierInput => ({
  name: values.name,
  contactName: values.contactName || null,
  phone: values.phone || null,
  email: values.email || null,
  notes: values.notes || null,
});
