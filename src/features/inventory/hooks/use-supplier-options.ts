import { useSuppliersQuery } from "@/features/suppliers";
import { PICKER_PAGE_SIZE, toComboboxOption } from "@/shared/ui/combobox";
import { getEditState } from "@/shared/utils";

import type { SheetMode } from "../types";

export const useSupplierOptions = (sheetMode: SheetMode | null) => {
  // Only active suppliers can be picked; the server refuses an inactive one.
  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading,
    isLoadingError,
    isFetchNextPageError,
  } = useSuppliersQuery(
    { isActive: true, limit: PICKER_PAGE_SIZE, sortBy: "name", sortOrder: "asc" },
    { enabled: sheetMode !== null },
  );

  const options =
    data?.pages.flatMap((page) => page.data).map((s) => ({ value: s.id, label: s.name })) ?? [];

  // The item's current supplier may be inactive or not loaded yet, so it is passed separately.
  const editedItem = getEditState(sheetMode)?.item;
  const selectedOption = toComboboxOption(
    editedItem?.supplierId && editedItem.supplier
      ? { id: editedItem.supplierId, name: editedItem.supplier }
      : null,
    (supplier) => supplier.name,
  );

  return {
    options,
    selectedOption,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading,
    isLoadingError,
    isFetchNextPageError,
  };
};
