import { useTableStore } from "@/shared/stores/table-store";

import type { OnChangeFn, VisibilityState } from "@tanstack/react-table";

const EMPTY: VisibilityState = {};

export const useColumnVisibilityInTable = (tableId: string) => {
  const storedVisibility = useTableStore((s) => s.columnVisibility[tableId] ?? EMPTY);
  const set = useTableStore((s) => s.setColumnVisibility);

  // The selection column used to be hideable, so a browser may still have it stored as hidden.
  const columnVisibility = Object.fromEntries(
    Object.entries(storedVisibility).filter(([columnId]) => columnId !== "select"),
  );

  const onColumnVisibilityChange: OnChangeFn<VisibilityState> = (updater) => {
    const next = typeof updater === "function" ? updater(columnVisibility) : updater;
    set(tableId, next);
  };

  return { columnVisibility, onColumnVisibilityChange };
};
