import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { AxiosError } from "axios";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { TasksTable } from "./TasksTable";

import type { Task } from "../api/tasks.api";

const TASK = { id: "t1", title: "Fix pump", status: "OPEN" } as Task;
const REASON = "A completed or cancelled task cannot change status";

const showError = vi.fn();
const startTask = vi.fn();

vi.mock("@/shared/ui/toast", () => ({
  toast: { success: vi.fn(), error: (...args: unknown[]) => showError(...args) },
}));
vi.mock("@tanstack/react-router", () => ({ useNavigate: () => vi.fn() }));
vi.mock("./TaskFormSheet", () => ({ TaskFormSheet: () => null }));
vi.mock("../hooks/use-task-form", () => ({ useTaskForm: () => ({}) }));
vi.mock("../hooks/use-task-delete", () => ({ useTaskDelete: () => ({ deleteTarget: null }) }));
vi.mock("../hooks/use-tasks-data", () => ({ useTasksData: () => ({ tasks: [TASK] }) }));
vi.mock("@/shared/ui/data-table", () => ({
  DataTable: ({ columns }: { columns: () => void }) => (
    <button onClick={columns}>Open start</button>
  ),
}));
vi.mock("../hooks/use-task-columns", () => ({
  useTaskColumns:
    ({ onRequestStart }: { onRequestStart: (task: Task) => void }) =>
    () =>
      onRequestStart(TASK),
}));
vi.mock("../hooks/use-task-start-sheet", () => ({
  useTaskStartSheet: () => ({
    photoUrl: "https://example.com/before.png",
    isUploading: false,
    uploadProgress: 0,
    isStarting: false,
    handlePhotoUpload: vi.fn(),
    handleStart: startTask,
  }),
}));

beforeEach(() => {
  startTask.mockRejectedValue(
    new AxiosError("failed", "ERR", undefined, undefined, {
      status: 409,
      data: { success: false, error: { code: "CONFLICT", message: REASON } },
    } as never),
  );
});

describe("TasksTable start work", () => {
  it("gives the server's reason when the task cannot be started", async () => {
    render(<TasksTable tableState={{}} onSetTableState={vi.fn()} />);

    fireEvent.click(screen.getByText("Open start"));
    fireEvent.click(screen.getByRole("button", { name: "Start Work" }));

    await waitFor(() =>
      expect(showError).toHaveBeenCalledWith("Failed to start task", { description: REASON }),
    );
  });
});
