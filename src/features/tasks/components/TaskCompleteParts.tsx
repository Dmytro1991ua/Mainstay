import { AlertTriangle, Plus, Trash2 } from "lucide-react";

import { cn } from "@/shared/lib/utils";
import { Button } from "@/shared/ui/button";
import { InfiniteCombobox, type ComboboxOption } from "@/shared/ui/combobox";
import { parsePositiveInteger } from "@/shared/utils/parse-positive-integer";

import type { PartEntry } from "../hooks/use-task-complete-sheet";

type TaskCompletePartsProps = {
  parts: PartEntry[];
  partOptions: ComboboxOption[];
  loadedPartCount: number;
  fetchNextPage: () => void;
  hasNextPage: boolean;
  isFetchingNextPage: boolean;
  isLoading: boolean;
  isLoadingError: boolean;
  isFetchNextPageError: boolean;
  pickerItemId: string;
  pickerQty: string;
  onPickerItemChange: (id: string) => void;
  onPickerQtyChange: (qty: string) => void;
  onAddPart: () => void;
  onRemovePart: (idx: number) => void;
};

export const TaskCompleteParts = ({
  parts,
  partOptions,
  loadedPartCount,
  fetchNextPage,
  hasNextPage,
  isFetchingNextPage,
  isLoading,
  isLoadingError,
  isFetchNextPageError,
  pickerItemId,
  pickerQty,
  onPickerItemChange,
  onPickerQtyChange,
  onAddPart,
  onRemovePart,
}: TaskCompletePartsProps) => (
  <>
    <div className="flex min-w-0 gap-2">
      <div className="min-w-0 flex-1">
        <InfiniteCombobox
          value={pickerItemId}
          onValueChange={onPickerItemChange}
          options={partOptions}
          loadedCount={loadedPartCount}
          fetchNextPage={fetchNextPage}
          hasNextPage={hasNextPage}
          isFetchingNextPage={isFetchingNextPage}
          isLoading={isLoading}
          isLoadingError={isLoadingError}
          isFetchNextPageError={isFetchNextPageError}
          placeholder="Select a part…"
          clearable
          renderOption={(opt) => (
            <span className="flex w-full items-center justify-between gap-2">
              <span className="truncate">{opt.label}</span>
              {opt.meta?.isLowStock ? (
                <span className="flex shrink-0 items-center gap-1 text-xs text-amber">
                  <AlertTriangle className="size-3" />
                  Low stock
                </span>
              ) : null}
            </span>
          )}
        />
      </div>
      <input
        type="number"
        min={1}
        value={pickerQty}
        onChange={(e) => onPickerQtyChange(e.target.value)}
        aria-label="Quantity"
        aria-invalid={parsePositiveInteger(pickerQty) === null}
        className={cn(
          "w-16 shrink-0 rounded-lg border border-border bg-panel px-2.5 py-2 text-sm shadow-sm outline-none",
          "focus:border-accent focus:ring-2 focus:ring-accent/50 aria-invalid:border-red",
        )}
        placeholder="Qty"
      />
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={onAddPart}
        disabled={!pickerItemId || parsePositiveInteger(pickerQty) === null}
        className="h-auto shrink-0 py-2"
      >
        <Plus className="size-3.5" />
        Add
      </Button>
    </div>

    {parts.length > 0 && (
      <ul className="mt-3 flex flex-col gap-1">
        {parts.map((part, idx) => (
          <li
            key={`${part.inventoryItemId}-${idx}`}
            className="flex items-center gap-2 rounded-lg bg-panel-2 px-3 py-2 text-sm"
          >
            <span className="min-w-0 flex-1 break-words text-text">{part.name}</span>
            {part.isLowStock && (
              <span className="flex shrink-0 items-center gap-1 text-xs text-amber">
                <AlertTriangle className="size-3" />
                Low stock
              </span>
            )}
            <span className="shrink-0 text-text-3">× {part.quantityUsed}</span>
            <button
              type="button"
              onClick={() => onRemovePart(idx)}
              className="flex size-5 pointer-coarse:size-8 shrink-0 items-center justify-center rounded text-text-3 transition-colors hover:bg-red-soft hover:text-red"
            >
              <Trash2 className="size-3" />
            </button>
          </li>
        ))}
      </ul>
    )}
  </>
);
