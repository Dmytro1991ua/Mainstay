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
  isFetchNextPageError: boolean;
};

export const SupplierField = ({
  field,
  options,
  selectedOption,
  fetchNextPage,
  hasNextPage,
  isFetchingNextPage,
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
      isFetchNextPageError={isFetchNextPageError}
      placeholder="Pick a supplier (optional)"
      clearable
    />
  </FormField>
);
