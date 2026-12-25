import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { CommentItem } from "./CommentItem";

import type { TaskComment } from "../api/comments.api";

const buildComment = (overrides: Partial<TaskComment> = {}): TaskComment => ({
  id: "c1",
  taskId: "t1",
  body: "Replaced the filter",
  author: { id: "u1", userName: "jane_doe", email: "jane@example.com" },
  createdAt: "2026-12-01T10:00:00.000Z",
  ...overrides,
});

const renderComment = (comment: TaskComment, canDelete = false) =>
  render(
    <ul>
      <CommentItem comment={comment} canDelete={canDelete} onDelete={vi.fn()} />
    </ul>,
  );

describe("CommentItem", () => {
  it("shows the author's name and initials", () => {
    renderComment(buildComment());

    expect(screen.getByText("Jane Doe")).toBeInTheDocument();
    expect(screen.getByText("JA")).toBeInTheDocument();
  });

  it("shows 'Deleted user' and a '?' avatar when the author's account was deleted", () => {
    renderComment(buildComment({ author: null }));

    expect(screen.getByText("Deleted user")).toBeInTheDocument();
    expect(screen.getByText("?")).toBeInTheDocument();
    expect(screen.getByText("Replaced the filter")).toBeInTheDocument();
  });

  it("still offers delete on a comment without an author when the viewer may delete it", () => {
    renderComment(buildComment({ author: null }), true);

    expect(screen.getByRole("button", { name: "Delete comment" })).toBeInTheDocument();
  });
});
