import { INVENTORY_KEY } from "@/features/inventory/hooks/use-inventory";
import { REORDERS_KEY } from "@/features/reorders/hooks/use-reorders";
import { useInfiniteQueryList, useMutation } from "@/shared/hooks/use-crud";

import {
  createSupplier,
  deleteSupplier,
  fetchSuppliers,
  updateSupplier,
  type Supplier,
  type SupplierListParams,
  type UpdateSupplierInput,
} from "../api/suppliers.api";

export const SUPPLIERS_KEY = "suppliers";

// Stock items and reorders show the supplier's name and contact, so they refresh with it.
const SUPPLIER_SHOWN_IN = [INVENTORY_KEY, REORDERS_KEY];

export const useSuppliersQuery = (params: SupplierListParams, options?: { enabled?: boolean }) =>
  useInfiniteQueryList<Supplier, SupplierListParams>(
    SUPPLIERS_KEY,
    params,
    fetchSuppliers,
    options,
  );

export const useCreateSupplier = () => useMutation(SUPPLIERS_KEY, createSupplier);

export const useUpdateSupplier = () =>
  useMutation(
    SUPPLIERS_KEY,
    ({ id, data }: { id: string; data: UpdateSupplierInput }) => updateSupplier(id, data),
    { alsoInvalidate: SUPPLIER_SHOWN_IN },
  );

export const useDeleteSupplier = () => useMutation(SUPPLIERS_KEY, deleteSupplier);
