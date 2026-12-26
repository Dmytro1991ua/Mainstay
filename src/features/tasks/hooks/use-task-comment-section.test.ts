import { renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { useAuthStore, type User } from "@/shared/stores/auth-store";

import { useTaskCommentSection } from "./use-task-comment-section";

import type { TaskComment } from "../api/comments.api";

vi.mock("@/features/tasks/hooks/use-task-comments", () => ({
  useTaskComments: () => ({ data: [], isPending: false, isError: false, refetch: vi.fn() }),
  useCreateComment: () => ({ mutateAsync: vi.fn(), isPending: false }),
  useDeleteComment: () => ({ mutateAsync: vi.fn() }),
}));

const buildUser = (overrides: Partial<User>): User => ({
  id: "u1",
  userName: "jane_doe",
  email: "jane@example.com",
  roles: ["TECHNICIAN"],
  status: "ACTIVE",
  availability: null,
  createdAt: "2026-12-01T10:00:00.000Z",
  updatedAt: "2026-12-01T10:00:00.000Z",
  ...overrides,
});

const buildComment = (author: TaskComment["author"]): TaskComment => ({
  id: "c1",
  taskId: "t1",
  body: "Replaced the filter",
  author,
  createdAt: "2026-12-01T10:00:00.000Z",
});

const OWN_AUTHOR = { id: "u1", userName: "jane_doe", email: "jane@example.com" };
const OTHER_AUTHOR = { id: "u2", userName: "john_doe", email: "john@example.com" };

const getCanDelete = () => renderHook(() => useTaskCommentSection("t1")).result.current.canDelete;

afterEach(() => useAuthStore.setState({ user: null }));

describe("useTaskCommentSection canDelete", () => {
  it("lets a technician delete only their own comment", () => {
    useAuthStore.setState({ user: buildUser({ roles: ["TECHNICIAN"] }) });
    const canDelete = getCanDelete();

    expect(canDelete(buildComment(OWN_AUTHOR))).toBe(true);
    expect(canDelete(buildComment(OTHER_AUTHOR))).toBe(false);
  });

  it("lets an admin delete any comment, including one whose author was deleted", () => {
    useAuthStore.setState({ user: buildUser({ roles: ["ADMIN"] }) });
    const canDelete = getCanDelete();

    expect(canDelete(buildComment(OTHER_AUTHOR))).toBe(true);
    expect(canDelete(buildComment(null))).toBe(true);
  });

  it("does not let a non-admin delete a comment whose author was deleted", () => {
    useAuthStore.setState({ user: buildUser({ roles: ["MANAGER"] }) });

    expect(getCanDelete()(buildComment(null))).toBe(false);
  });

  it("does not let a signed-out viewer delete a comment whose author was deleted", () => {
    useAuthStore.setState({ user: null });

    expect(getCanDelete()(buildComment(null))).toBe(false);
  });
});
