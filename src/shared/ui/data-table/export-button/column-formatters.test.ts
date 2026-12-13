import { createTable, getCoreRowModel } from "@tanstack/react-table";
import { describe, expect, it, vi } from "vitest";

import { getDataToExport } from "./utils";

vi.mock("./config", () => ({
  columnsValueAccessors: { name: () => '=HYPERLINK("http://x")' },
}));

type Row = { name: string };

const buildTable = (data: Row[]) => {
  const table = createTable<Row>({
    data,
    columns: [{ id: "name", accessorKey: "name", header: "Name" }],
    getCoreRowModel: getCoreRowModel(),
    state: {},
    onStateChange: () => {},
    renderFallbackValue: null,
  });
  table.setOptions((options) => ({ ...options, state: table.initialState }));
  return table;
};

describe("getDataToExport with a column formatter", () => {
  it("escapes formulas and quotes in what the formatter returns", () => {
    const table = buildTable([{ name: "Pump" }]);

    const rows = getDataToExport(table.getVisibleLeafColumns(), table.getCoreRowModel());

    expect(rows).toEqual([["Name"], ['\'=HYPERLINK(""http://x"")']]);
  });
});
