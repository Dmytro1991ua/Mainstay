import { flexRender, type Table } from "@tanstack/react-table";
import { type KeyboardEvent } from "react";

import { cn } from "@/shared/lib/utils";

import { CARD_BODY_CLASS, CARD_CELL_CLASS, CARD_ROW_CLASS, getCardCellKind } from "./card-layout";
import { columnLabel } from "./utils";

import type { RowHighlightInfo } from "./types";

type DataTableBodyProps<TData> = {
  table: Table<TData>;
  onRowClick?: (row: TData) => void;
  getRowHighlightInfo?: (rowOriginal: TData) => RowHighlightInfo;
  isRowDisabled?: (rowOriginal: TData) => boolean;
  rowTooltipMessage?: string | ((rowOriginal: TData) => string);
};

const onRowKeyDown = <TData,>(e: KeyboardEvent, row: TData, handler: (row: TData) => void) => {
  // A key pressed on a control inside the row belongs to that control.
  if (e.target !== e.currentTarget) return;

  if (e.key === "Enter" || e.key === " ") {
    e.preventDefault();
    handler(row);
  }
};

export const DataTableBody = <TData,>({
  table,
  onRowClick,
  getRowHighlightInfo,
  isRowDisabled,
  rowTooltipMessage,
}: DataTableBodyProps<TData>) => {
  "use no memo";
  // Taken from all columns, so hiding the primary one doesn't turn the next value into an unlabelled title.
  const titleColumnId = table
    .getAllLeafColumns()
    .find((column) => column.id !== "select" && column.id !== "actions")?.id;

  return (
    <tbody className={CARD_BODY_CLASS}>
      {table.getRowModel().rows.map((row) => (
        <tr
          key={row.id}
          data-selected={row.getIsSelected()}
          onClick={
            onRowClick
              ? (e) => {
                  // A menu opened from the row lives outside it in the page, yet its clicks reach here.
                  if (!(e.target instanceof Element) || !e.currentTarget.contains(e.target)) return;
                  if (e.target.closest("[data-stop-row-click]")) return;
                  onRowClick(row.original);
                }
              : undefined
          }
          onKeyDown={onRowClick ? (e) => onRowKeyDown(e, row.original, onRowClick) : undefined}
          tabIndex={onRowClick ? 0 : undefined}
          title={
            typeof rowTooltipMessage === "string"
              ? rowTooltipMessage
              : rowTooltipMessage?.(row.original)
          }
          className={cn(
            "group border-b border-border transition-colors last:border-0",
            CARD_ROW_CLASS,
            row.getVisibleCells().some((cell) => cell.column.id === "select") && "max-sm:pl-10",
            getRowHighlightInfo?.(row.original).isHighlighted &&
              getRowHighlightInfo(row.original).highlightStyles,
            onRowClick &&
              "cursor-pointer hover:bg-accent/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50",
            row.getIsSelected() && "bg-accent/5",
            isRowDisabled?.(row.original) && "cursor-not-allowed opacity-40",
          )}
        >
          {row.getVisibleCells().map((cell) => {
            const kind = getCardCellKind(cell.column.id, titleColumnId);

            return (
              <td
                key={cell.id}
                data-label={kind === "field" ? columnLabel(cell.column) : undefined}
                style={{ width: cell.column.getSize() }}
                className={cn(
                  "px-3 py-3 text-sm text-text max-sm:w-auto! max-sm:p-0",
                  CARD_CELL_CLASS[kind],
                )}
              >
                <div className="max-sm:min-w-0 max-sm:wrap-anywhere">
                  {flexRender(cell.column.columnDef.cell, cell.getContext())}
                </div>
              </td>
            );
          })}
        </tr>
      ))}
    </tbody>
  );
};
