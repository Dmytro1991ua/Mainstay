import { flexRender, type Header, type Table } from "@tanstack/react-table";
import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";
import { type KeyboardEvent } from "react";

import { cn } from "@/shared/lib/utils";

import { columnLabel } from "./utils";

const MIN_COL_SIZE = 40;

type DataTableHeaderProps<TData> = {
  table: Table<TData>;
  enableColumnResizing?: boolean;
  isScrolled?: boolean;
};

const SortIcon = ({ sorted }: { sorted: false | "asc" | "desc" }) => {
  if (sorted === "asc") return <ArrowUp className="ml-1.5 h-3.5 w-3.5 shrink-0" />;
  if (sorted === "desc") return <ArrowDown className="ml-1.5 h-3.5 w-3.5 shrink-0" />;
  return <ArrowUpDown className="ml-1.5 h-3.5 w-3.5 shrink-0 opacity-40" />;
};

const makeResizeKeyHandler =
  <TData,>(header: Header<TData, unknown>, table: Table<TData>) =>
  (e: KeyboardEvent) => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;

    e.preventDefault();

    const delta = e.key === "ArrowLeft" ? -10 : 10;

    table.setColumnSizing((prev) => ({
      ...prev,
      [header.column.id]: Math.max(MIN_COL_SIZE, header.column.getSize() + delta),
    }));
  };

const HeaderCellContent = <TData,>({ header }: { header: Header<TData, unknown> }) => {
  "use no memo";
  if (header.isPlaceholder) return null;

  const canSort = header.column.getCanSort();
  const content = flexRender(header.column.columnDef.header, header.getContext());

  if (canSort) {
    return (
      <button
        type="button"
        className="flex w-full cursor-pointer select-none items-center bg-transparent p-0 text-inherit hover:text-text"
        onClick={header.column.getToggleSortingHandler()}
      >
        {content}
        <SortIcon sorted={header.column.getIsSorted()} />
      </button>
    );
  }

  return <span className="flex items-center">{content}</span>;
};

export const DataTableHeader = <TData,>({
  table,
  enableColumnResizing,
  isScrolled,
}: DataTableHeaderProps<TData>) => {
  "use no memo";
  // Cards have no header row; only its controls (select all, sorting) are kept on narrow screens.
  const hasCardControls = table
    .getVisibleLeafColumns()
    .some((column) => column.id === "select" || column.getCanSort());

  return (
    <thead
      className={cn(
        "max-sm:sticky max-sm:top-0 max-sm:z-10 max-sm:block",
        !hasCardControls && "max-sm:hidden",
      )}
    >
      {table.getHeaderGroups().map((headerGroup) => (
        <tr
          key={headerGroup.id}
          className="max-sm:flex max-sm:items-center max-sm:gap-4 max-sm:overflow-x-auto max-sm:whitespace-nowrap max-sm:border-b max-sm:border-border max-sm:bg-panel-2 max-sm:px-3 max-sm:py-1"
        >
          {headerGroup.headers.map((header) => {
            const canResize = enableColumnResizing && header.column.getCanResize();

            return (
              <th
                key={header.id}
                colSpan={header.colSpan}
                style={{ width: header.getSize() }}
                className={cn(
                  "sticky top-0 z-10 border-b border-border bg-panel-2 py-2.5 text-xs font-medium tracking-wide text-text-3",
                  isScrolled && "shadow-[0_4px_6px_-2px_rgb(0_0_0/0.08)]",
                  (header.column.columnDef.meta as { headerClassName?: string } | undefined)
                    ?.headerClassName ?? "px-3 text-left",
                  "max-sm:static max-sm:w-auto! max-sm:border-0 max-sm:bg-transparent max-sm:p-0 max-sm:py-1.5 max-sm:shadow-none",
                  !header.column.getCanSort() && header.column.id !== "select" && "max-sm:hidden",
                  // Without its column the "select all" checkbox needs a visible name.
                  header.column.id === "select" &&
                    "max-sm:flex max-sm:shrink-0 max-sm:items-center max-sm:gap-2 max-sm:after:content-['All']",
                )}
              >
                <HeaderCellContent header={header} />

                {canResize && (
                  <button
                    type="button"
                    aria-label={`Resize ${columnLabel(header.column)} column`}
                    onMouseDown={header.getResizeHandler()}
                    onTouchStart={header.getResizeHandler()}
                    onKeyDown={makeResizeKeyHandler(header, table)}
                    className={cn(
                      "absolute top-0 right-0 h-full w-1 cursor-col-resize touch-none select-none outline-none",
                      "hover:bg-accent/40 focus-visible:bg-accent/40 max-sm:hidden",
                      header.column.getIsResizing() && "bg-accent",
                    )}
                  />
                )}
              </th>
            );
          })}
        </tr>
      ))}
    </thead>
  );
};
