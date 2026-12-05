import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { useTableStore } from "@/shared/stores/table-store";

import { DataTable } from "./DataTable";

type Row = { name: string; count: number };

const columns = [
  { id: "name", accessorKey: "name", header: "Name" },
  { id: "count", accessorKey: "count", header: "Open" },
];

const renderTable = () =>
  render(
    <DataTable
      columns={columns}
      data={[{ name: "Pump", count: 3 } satisfies Row]}
      tableId="card-test"
      tableState={{}}
      onSetTableState={vi.fn()}
    />,
  );

afterEach(() => useTableStore.setState({ columnVisibility: {} }));

describe("card labels on narrow screens", () => {
  // `data-label` is the text the card layout prints in front of a value.
  it("leaves the primary column unlabelled and names the others", () => {
    renderTable();

    expect(screen.getByRole("cell", { name: "Pump" })).not.toHaveAttribute("data-label");
    expect(screen.getByRole("cell", { name: "3" })).toHaveAttribute("data-label", "Open");
  });

  it("keeps a value labelled when the primary column is hidden", () => {
    useTableStore.setState({ columnVisibility: { "card-test": { name: false } } });

    renderTable();

    expect(screen.getByRole("cell", { name: "3" })).toHaveAttribute("data-label", "Open");
  });
});
