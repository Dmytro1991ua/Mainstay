import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { useTaskStartSheet } from "./use-task-start-sheet";

import type { Task } from "../api/tasks.api";

const updateStatus = vi.fn();
const uploadBeforePhoto = vi.fn();

vi.mock("@tanstack/react-query", () => ({
  useQueryClient: () => ({ invalidateQueries: vi.fn() }),
}));
vi.mock("./use-tasks", () => ({
  TASKS_KEY: "tasks",
  useUpdateTask: () => ({ mutateAsync: updateStatus, isPending: false }),
}));
vi.mock("../api/tasks.api", () => ({
  uploadBeforePhoto: (...args: unknown[]) => uploadBeforePhoto(...args),
}));
vi.mock("@/shared/utils/image", () => ({ MAX_PHOTO_SIZE: 1, readImageFile: vi.fn() }));

const OPEN_TASK = { id: "t1", status: "OPEN", beforePhotoUrl: null } as Task;
const PHOTO = new File(["x"], "before.png", { type: "image/png" });

const renderSheet = (task = OPEN_TASK) => renderHook(() => useTaskStartSheet(task)).result;

beforeEach(() => {
  vi.clearAllMocks();
  uploadBeforePhoto.mockResolvedValue({ beforePhotoUrl: "https://example.com/before.png" });
});

describe("useTaskStartSheet", () => {
  it("uploads the before photo without starting the task", async () => {
    const sheet = renderSheet();

    await act(() => sheet.current.handlePhotoUpload([PHOTO]));

    expect(sheet.current.photoUrl).toBe("https://example.com/before.png");
    expect(updateStatus).not.toHaveBeenCalled();
  });

  it("moves the task to In Progress on Start Work", async () => {
    const sheet = renderSheet();

    await act(() => sheet.current.handlePhotoUpload([PHOTO]));
    await act(() => sheet.current.handleStart());

    expect(updateStatus).toHaveBeenCalledExactlyOnceWith({
      id: "t1",
      data: { status: "IN_PROGRESS" },
    });
  });

  it("sends the status even when its copy of the task already says In Progress", async () => {
    const sheet = renderSheet({ ...OPEN_TASK, status: "IN_PROGRESS" });

    await act(() => sheet.current.handleStart());

    expect(updateStatus).toHaveBeenCalledOnce();
  });
});
