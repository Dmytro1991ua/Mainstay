import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { describe, expect, it, vi } from "vitest";

import { useAuthStore } from "@/shared/stores/auth-store";
import { server } from "@/test/msw/server";

import { RecurringTasksPage } from "./RecurringTasksPage";

import type { ReactNode } from "react";

vi.mock("@tanstack/react-router", () => ({
  useNavigate: () => vi.fn(),
  Link: ({ children }: { children: ReactNode }) => <a href="/">{children}</a>,
}));

const renderPageAs = (role: "ADMIN" | "TECHNICIAN") => {
  server.use(http.get("*/recurring-tasks", () => new HttpResponse(null, { status: 500 })));
  useAuthStore
    .getState()
    .setSession("token", { id: "user-1", roles: [role] } as Parameters<
      ReturnType<typeof useAuthStore.getState>["setSession"]
    >[1]);
  render(
    <QueryClientProvider
      client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}
    >
      <RecurringTasksPage />
    </QueryClientProvider>,
  );
};

describe("schedules page access", () => {
  it("tells technicians the page is for managers instead of trying to load it", () => {
    renderPageAs("TECHNICIAN");

    expect(screen.getByText("Managers only")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "New schedule" })).not.toBeInTheDocument();
  });

  it("shows the schedules to admins", () => {
    renderPageAs("ADMIN");

    expect(screen.queryByText("Managers only")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "All" })).toBeInTheDocument();
  });
});
