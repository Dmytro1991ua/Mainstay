import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { describe, expect, it, vi } from "vitest";

import { useAuthStore } from "@/shared/stores/auth-store";
import { server } from "@/test/msw/server";

import { ChangeLogEntryRow } from "./ChangeLogEntryRow";

import type { ChangeLogEntry } from "../api/change-log-api";
import type { ReactNode } from "react";

vi.mock("@tanstack/react-router", () => ({
  Link: ({
    children,
    to,
    params,
  }: {
    children: ReactNode;
    to: string;
    params: Record<string, string>;
  }) => <a href={to.replace(/\$(\w+)/g, (_, key: string) => params[key])}>{children}</a>,
}));

const entry = (overrides: Partial<ChangeLogEntry> = {}): ChangeLogEntry => ({
  id: "e1",
  action: "UPDATE",
  entityType: "ASSET",
  entityId: "a1",
  entityLabel: "Forklift 3",
  userId: "u1",
  userName: "Dana",
  changes: [{ field: "location", oldValue: "Dock A", newValue: "Dock B" }],
  createdAt: new Date().toISOString(),
  ...overrides,
});

const renderRow = (value: ChangeLogEntry, isRecordDeleted = false) => {
  useAuthStore
    .getState()
    .setSession("token", { id: "me", roles: ["MANAGER"] } as Parameters<
      ReturnType<typeof useAuthStore.getState>["setSession"]
    >[1]);
  server.use(
    http.get("*/users", () =>
      HttpResponse.json({
        success: true,
        data: [],
        meta: { page: 1, pages: 1, total: 0, limit: 20 },
      }),
    ),
    http.get("*/change-log/filters", () =>
      HttpResponse.json({ success: true, data: { actions: [], entityTypes: [], users: [] } }),
    ),
  );

  render(
    <QueryClientProvider
      client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}
    >
      <ChangeLogEntryRow entry={value} isRecordDeleted={isRecordDeleted} />
    </QueryClientProvider>,
  );
};

describe("ChangeLogEntryRow", () => {
  it("shows who changed what, with the old and the new value", () => {
    renderRow(entry());

    expect(screen.getByText("Updated")).toBeInTheDocument();
    expect(screen.getByText("Asset")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Forklift 3" })).toHaveAttribute("href", "/assets/a1");
    expect(screen.getByText(/Dana/)).toBeInTheDocument();
    expect(screen.getByText("Location")).toBeInTheDocument();
    expect(screen.getByText("Dock A")).toBeInTheDocument();
    expect(screen.getByText("Dock B")).toBeInTheDocument();
  });

  it("does not link a record that was deleted", () => {
    renderRow(
      entry({
        action: "DELETE",
        changes: [{ field: "location", oldValue: "Dock A", newValue: null }],
      }),
    );

    expect(screen.getByText("Deleted")).toBeInTheDocument();
    expect(screen.getByText("Forklift 3")).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Forklift 3" })).not.toBeInTheDocument();
  });

  it("does not link a record that a later change deleted", () => {
    renderRow(entry(), true);

    expect(screen.getByText("Forklift 3")).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Forklift 3" })).not.toBeInTheDocument();
  });

  it("does not link a record that has no page", () => {
    renderRow(entry({ entityType: "ASSET_DOWNTIME", entityLabel: "Breakdown" }));

    expect(screen.getByText("Breakdown")).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Breakdown" })).not.toBeInTheDocument();
  });

  it("names a system change and a deleted account", () => {
    renderRow(entry({ userId: null, userName: null }));
    expect(screen.getByText(/System/)).toBeInTheDocument();
  });

  it("shows a deleted account's name with a note", () => {
    renderRow(entry({ userId: null, userName: "Dana" }));
    expect(screen.getByText(/Dana \(account deleted\)/)).toBeInTheDocument();
  });

  it("falls back to the kind of record when the name was not saved", () => {
    renderRow(entry({ entityLabel: null, entityType: "TASK", entityId: "t1" }));

    expect(screen.getByRole("link", { name: "Task" })).toHaveAttribute("href", "/tasks/t1");
  });

  it("collapses a long list of changes and expands it on request", async () => {
    const changes = ["a", "b", "c", "d", "e"].map((field) => ({
      field: `note${field}`,
      oldValue: null,
      newValue: `value ${field}`,
    }));
    renderRow(entry({ action: "CREATE", changes }));

    expect(screen.getByText("value c")).toBeInTheDocument();
    expect(screen.queryByText("value d")).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Show 2 more" }));

    expect(screen.getByText("value e")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Show less" })).toHaveAttribute(
      "aria-expanded",
      "true",
    );
  });

  it("offers no expand button for a short list", () => {
    renderRow(entry());

    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });
});
