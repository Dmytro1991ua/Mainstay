import { act, fireEvent, render, screen } from "@testing-library/react";
import { AxiosError } from "axios";
import { expect, it, vi } from "vitest";

import { useTaskCancel } from "../hooks/use-task-cancel";

import { TaskCancelDialog } from "./TaskCancelDialog";

import type { Task } from "../api/tasks.api";

const cancelTask = vi.fn();

vi.mock("../hooks/use-tasks", () => ({
  useCancelTask: () => ({ mutateAsync: cancelTask, isPending: false }),
}));

const TASK = { id: "t1", title: "Fix pump" } as Task;

const CancelHarness = () => {
  const { cancelTarget, openCancel, closeCancel, handleCancel, isCancelling } = useTaskCancel();

  return (
    <>
      <button onClick={() => openCancel(TASK)}>Open cancel</button>
      <TaskCancelDialog
        target={cancelTarget}
        onConfirm={handleCancel}
        onClose={closeCancel}
        isCancelling={isCancelling}
      />
    </>
  );
};

const cancelRefusedWith = async (status: number) => {
  cancelTask.mockRejectedValue(
    new AxiosError("failed", "ERR", undefined, undefined, { status } as never),
  );
  render(<CancelHarness />);
  fireEvent.click(screen.getByText("Open cancel"));
  fireEvent.change(screen.getByRole("textbox"), { target: { value: "Not needed" } });
  await act(async () => fireEvent.click(screen.getByRole("button", { name: "Cancel task" })));
};

it.each([404, 409])("closes and drops the reason on %i, as the task moved on", async (status) => {
  await cancelRefusedWith(status);
  expect(screen.queryByRole("textbox")).toBeNull();

  fireEvent.click(screen.getByText("Open cancel"));
  expect(screen.getByRole("textbox")).toHaveValue("");
});

it("stays open with the typed reason on 500", async () => {
  await cancelRefusedWith(500);

  expect(screen.getByRole("textbox")).toHaveValue("Not needed");
});
