// Below `sm` each table row is drawn as a card. The table markup stays, so cells, row clicks,
// selection, sorting and infinite scroll behave the same at every width.

export const CARD_TABLE_CLASS = "max-sm:block max-sm:min-w-0";
export const CARD_BODY_CLASS = "max-sm:flex max-sm:flex-col max-sm:gap-2 max-sm:p-2";
export const CARD_ROW_CLASS =
  "max-sm:relative max-sm:flex max-sm:flex-col max-sm:gap-2 max-sm:rounded-lg max-sm:border max-sm:p-3 max-sm:last:border";

type CardCellKind = "select" | "title" | "field" | "actions";

export const CARD_CELL_CLASS: Record<CardCellKind, string> = {
  select: "max-sm:absolute max-sm:top-3.5 max-sm:left-3",
  title: "max-sm:block max-sm:font-medium",
  // The column name comes from `data-label`, so it never becomes part of the cell's text.
  // A cell with no content is hidden so its label doesn't float with no value next to it.
  field:
    "max-sm:has-[>div:empty]:hidden max-sm:flex max-sm:items-center max-sm:justify-between max-sm:gap-3 max-sm:before:shrink-0 max-sm:before:text-xs max-sm:before:text-text-3 max-sm:before:content-[attr(data-label)]",
  actions: "max-sm:has-[>div:empty]:hidden max-sm:flex max-sm:justify-end",
};

export const getCardCellKind = (columnId: string, titleColumnId?: string): CardCellKind => {
  if (columnId === "select" || columnId === "actions") return columnId;

  return columnId === titleColumnId ? "title" : "field";
};
