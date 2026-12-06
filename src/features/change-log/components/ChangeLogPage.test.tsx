import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { describe, expect, it, vi } from "vitest";

import { useAuthStore } from "@/shared/stores/auth-store";
import { server } from "@/test/msw/server";

import { ChangeLogPage } from "./ChangeLogPage";

import type { ChangeLogEntry } from "../api/change-log-api";
import type { ReactNode } from "react";

vi.mock("@tanstack/react-router", () => ({
  Link: ({ children }: { children: ReactNode }) => <a href="/">{children}</a>,
}));

const entry: ChangeLogEntry = {
  id: "e1",
  action: "UPDATE",
  entityType: "ASSET",
  entityId: "a1",
  entityLabel: "Forklift 3",
  userId: "u1",
  userName: "Dana",
  changes: [{ field: "location", oldValue: "Dock A", newValue: "Dock B" }],
  createdAt: new Date().toISOString(),
};

const page = (data: ChangeLogEntry[]) =>
  HttpResponse.json({
    success: true,
    data,
    meta: { page: 1, pages: 1, total: data.length, limit: 20 },
  });

const renderPageAs = (role: "MANAGER" | "TECHNICIAN") => {
  useAuthStore
    .getState()
    .setSession("token", { id: "me", roles: [role] } as Parameters<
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
      <ChangeLogPage />
    </QueryClientProvider>,
  );
};

describe("change log page", () => {
  it("tells technicians it is for managers without asking the server", () => {
    const onRequest = vi.fn(() => page([]));
    server.use(http.get("*/change-log", onRequest));

    renderPageAs("TECHNICIAN");

    expect(screen.getByText("Managers only")).toBeInTheDocument();
    expect(onRequest).not.toHaveBeenCalled();
  });

  it("lists the changes for a manager, with a note on what is not recorded", async () => {
    server.use(http.get("*/change-log", () => page([entry])));

    renderPageAs("MANAGER");

    expect(await screen.findByText("Forklift 3")).toBeInTheDocument();
    expect(screen.getByText("Dock B")).toBeInTheDocument();
    expect(screen.getByText(/Not recorded: reorders/)).toBeInTheDocument();
  });

  it("says nothing was recorded yet when the log is empty", async () => {
    server.use(http.get("*/change-log", () => page([])));

    renderPageAs("MANAGER");

    expect(await screen.findByText("No changes recorded")).toBeInTheDocument();
  });

  it("offers a retry when the log fails to load", async () => {
    let shouldFail = true;
    server.use(
      http.get("*/change-log", () =>
        shouldFail ? new HttpResponse(null, { status: 500 }) : page([entry]),
      ),
    );

    renderPageAs("MANAGER");

    expect(await screen.findByText("Couldn't load the change log")).toBeInTheDocument();
    expect(screen.queryByText("No changes recorded")).not.toBeInTheDocument();

    shouldFail = false;
    await userEvent.click(screen.getByRole("button", { name: "Retry" }));

    expect(await screen.findByText("Forklift 3")).toBeInTheDocument();
  });
});
