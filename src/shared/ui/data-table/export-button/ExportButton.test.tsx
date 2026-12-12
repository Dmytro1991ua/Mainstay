import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { DataTable } from "../DataTable";

type Row = { name: string; count: number };

const columns = [
  { id: "name", accessorKey: "name", header: "Name" },
  { id: "count", accessorKey: "count", header: "Open" },
];

const renderTable = (data: Row[]) => (
  <DataTable
    columns={columns}
    data={data}
    tableId="export-test"
    tableState={{}}
    onSetTableState={vi.fn()}
    exportFilename="pumps"
  />
);

const createdFiles: Blob[] = [];

beforeEach(() => {
  vi.stubGlobal("URL", {
    ...URL,
    createObjectURL: vi.fn((file: Blob) => {
      createdFiles.push(file);
      return "blob:export";
    }),
    revokeObjectURL: vi.fn(),
  });
  vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => {});
});

afterEach(() => {
  createdFiles.length = 0;
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

const clickExportAndReadFile = async (): Promise<string> => {
  fireEvent.click(screen.getByLabelText("Export"));
  const file = createdFiles.at(-1);
  if (!file) throw new Error("Export created no file");
  return new TextDecoder("utf-8", { ignoreBOM: true }).decode(await file.arrayBuffer());
};

describe("ExportButton", () => {
  it("exports the rows the table shows when clicked, even if they loaded after the first render", async () => {
    const { rerender } = render(renderTable([]));
    rerender(renderTable([{ name: "Pump", count: 3 }]));

    const csv = await clickExportAndReadFile();

    expect(csv).toBe('﻿sep=,\n"Name","Open"\n"Pump","3"');
  });

  it("writes zero as 0, not as an empty cell", async () => {
    render(renderTable([{ name: "Valve", count: 0 }]));

    const csv = await clickExportAndReadFile();

    expect(csv.split("\n").at(-1)).toBe('"Valve","0"');
  });
});
