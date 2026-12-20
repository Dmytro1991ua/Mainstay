import { flattenPages } from "@/shared/hooks/use-crud";
import { useDebounce } from "@/shared/hooks/use-debounce";
import type { TableUrlState } from "@/shared/ui/data-table";

import { buildSupplierParams } from "../utils";

import { useSupplierPermissions } from "./use-supplier-permissions";
import { useSuppliersQuery } from "./use-suppliers";

export const useSuppliersData = (tableState: TableUrlState) => {
  const { canManage, canDelete } = useSupplierPermissions();

  const debouncedSearch = useDebounce(tableState.search, 300);
  const { data, isLoading, isError, refetch, hasNextPage, fetchNextPage, isFetchingNextPage } =
    useSuppliersQuery(buildSupplierParams(tableState, debouncedSearch));

  return {
    suppliers: flattenPages(data),
    isLoading,
    isError,
    refetch,
    canManage,
    canDelete,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
  };
};
