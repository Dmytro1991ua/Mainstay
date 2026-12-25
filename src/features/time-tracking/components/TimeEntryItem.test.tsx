import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { TimeEntryItem } from "./TimeEntryItem";

import type { TimeEntry } from "../api/time-entries.api";

const buildEntry = (overrides: Partial<TimeEntry> = {}): TimeEntry => ({
  id: "e1",
  taskId: "t1",
  minutes: 90,
  workedOn: "2026-12-01",
  note: null,
  user: { id: "u1", userName: "jane_doe" },
  createdAt: "2026-12-01T10:00:00.000Z",
  ...overrides,
});

const renderEntry = (entry: TimeEntry) =>
  render(
    <ul>
      <TimeEntryItem entry={entry} canDelete={false} onDelete={vi.fn()} />
    </ul>,
  );

describe("TimeEntryItem", () => {
  it("shows the worker's name", () => {
    renderEntry(buildEntry());

    expect(screen.getByText(/Jane Doe/)).toBeInTheDocument();
  });

  it("shows 'Deleted user' when the worker's account was deleted", () => {
    renderEntry(buildEntry({ user: null }));

    expect(screen.getByText(/Deleted user/)).toBeInTheDocument();
  });
});
