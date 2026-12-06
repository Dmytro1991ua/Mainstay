import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { describe, expect, it, vi } from "vitest";

import { useAuthStore } from "@/shared/stores/auth-store";
import { server } from "@/test/msw/server";

import { RecurringTaskDetailPage } from "./RecurringTaskDetailPage";

import type { ReactNode } from "react";

vi.mock("@tanstack/react-router", () => ({
  useNavigate: () => vi.fn(),
  Link: ({ children }: { children: ReactNode }) => <a href="/recurring-tasks">{children}</a>,
}));

describe("schedule detail page access", () => {
  it("tells technicians the page is for managers without asking the server", () => {
    const onRequest = vi.fn(() => new HttpResponse(null, { status: 403 }));
    server.use(http.get("*/recurring-tasks/schedule-1", onRequest));
    useAuthStore
      .getState()
      .setSession("token", { id: "user-1", roles: ["TECHNICIAN"] } as Parameters<
        ReturnType<typeof useAuthStore.getState>["setSession"]
      >[1]);

    render(
      <QueryClientProvider
        client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}
      >
        <RecurringTaskDetailPage scheduleId="schedule-1" />
      </QueryClientProvider>,
    );

    expect(screen.getByText("Managers only")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Retry" })).not.toBeInTheDocument();
    expect(onRequest).not.toHaveBeenCalled();
  });
});
