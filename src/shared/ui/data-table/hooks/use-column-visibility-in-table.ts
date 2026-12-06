import { useTableStore } from "@/shared/stores/table-store";

import type { OnChangeFn, VisibilityState } from "@tanstack/react-table";

const EMPTY: VisibilityState = {};

// These columns used to be hideable, so a browser may still have them stored as hidden.
const ALWAYS_VISIBLE_COLUMN_IDS = new Set(["select", "actions"]);

export const useColumnVisibilityInTable = (tableId: string) => {
  const storedVisibility = useTableStore((s) => s.columnVisibility[tableId] ?? EMPTY);
  const set = useTableStore((s) => s.setColumnVisibility);

  const columnVisibility = Object.fromEntries(
    Object.entries(storedVisibility).filter(
      ([columnId]) => !ALWAYS_VISIBLE_COLUMN_IDS.has(columnId),
    ),
  );

  const onColumnVisibilityChange: OnChangeFn<VisibilityState> = (updater) => {
    const next = typeof updater === "function" ? updater(columnVisibility) : updater;
    set(tableId, next);
  };

  return { columnVisibility, onColumnVisibilityChange };
};
