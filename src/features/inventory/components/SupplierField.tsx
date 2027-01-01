import type { ComboboxOption } from "@/shared/ui/combobox";
import { InfiniteCombobox } from "@/shared/ui/combobox";
import { FormField } from "@/shared/ui/form-field";

import type { InventoryFormValues } from "../validation";
import type { ControllerRenderProps } from "react-hook-form";

type SupplierFieldProps = {
  field: ControllerRenderProps<InventoryFormValues, "supplierId">;
  options: ComboboxOption[];
  selectedOption?: ComboboxOption;
  fetchNextPage: () => void;
  hasNextPage: boolean;
  isFetchingNextPage: boolean;
  isLoading: boolean;
  isLoadingError: boolean;
  isFetchNextPageError: boolean;
};

export const SupplierField = ({
  field,
  options,
  selectedOption,
  fetchNextPage,
  hasNextPage,
  isFetchingNextPage,
  isLoading,
  isLoadingError,
  isFetchNextPageError,
}: SupplierFieldProps) => (
  <FormField id="inv-supplierId" label="Supplier">
    <InfiniteCombobox
      value={field.value}
      onValueChange={field.onChange}
      options={options}
      selectedOption={selectedOption}
      fetchNextPage={fetchNextPage}
      hasNextPage={hasNextPage}
      isFetchingNextPage={isFetchingNextPage}
      isLoading={isLoading}
      isLoadingError={isLoadingError}
      isFetchNextPageError={isFetchNextPageError}
      placeholder="Pick a supplier (optional)"
      clearable
    />
  </FormField>
);
