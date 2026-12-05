import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import { useTableStore } from "@/shared/stores/table-store";
import { DataTable } from "@/shared/ui/data-table/DataTable";

import { useTaskColumns } from "./use-task-columns";

// Pending renders the header row without needing task data.
const TasksTableUnderTest = ({ isPending }: { isPending?: boolean }) => {
  const columns = useTaskColumns({
    canManage: true,
    canDelete: true,
    isTechnician: false,
    onEdit: vi.fn(),
    onDelete: vi.fn(),
  });

  return (
    <DataTable
      columns={columns}
      data={[]}
      isPending={isPending}
      tableId="tasks-test"
      tableState={{}}
      onSetTableState={vi.fn()}
      enableRowSelection
    />
  );
};

afterEach(() => useTableStore.setState({ columnVisibility: {} }));

describe("task table column menu", () => {
  it("offers the data columns but not the selection column", async () => {
    render(<TasksTableUnderTest />);

    await userEvent.click(screen.getByRole("button", { name: "Customize columns" }));

    expect(screen.getByRole("menuitem", { name: /Priority/ })).toBeInTheDocument();
    expect(screen.queryByRole("menuitem", { name: /select/i })).not.toBeInTheDocument();
  });

  it("brings the selection column back if it was hidden earlier", () => {
    useTableStore.setState({ columnVisibility: { "tasks-test": { select: false } } });

    render(<TasksTableUnderTest isPending />);

    expect(screen.getByRole("checkbox", { name: "Select all rows" })).toBeInTheDocument();
  });
});
