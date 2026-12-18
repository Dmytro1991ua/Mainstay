import { useInfiniteQueryList } from "@/shared/hooks/use-crud";

import { fetchSuppliers, type Supplier, type SupplierListParams } from "../api/suppliers.api";

export const SUPPLIERS_KEY = "suppliers";

export const useSuppliersQuery = (params: SupplierListParams, options?: { enabled?: boolean }) =>
  useInfiniteQueryList<Supplier, SupplierListParams>(
    SUPPLIERS_KEY,
    params,
    fetchSuppliers,
    options,
  );
