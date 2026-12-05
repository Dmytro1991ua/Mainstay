import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { describe, expect, it, vi } from "vitest";

import { server } from "@/test/msw/server";

import { NotificationsList } from "./NotificationsList";

vi.mock("@tanstack/react-router", () => ({ useNavigate: () => vi.fn() }));

const renderList = () =>
  render(
    <QueryClientProvider
      client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}
    >
      <NotificationsList />
    </QueryClientProvider>,
  );

describe("notifications list", () => {
  it("says the load failed, not that you are caught up, when the server fails", async () => {
    server.use(http.get("*/notifications", () => new HttpResponse(null, { status: 500 })));

    renderList();

    expect(await screen.findByText("Couldn't load notifications")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Retry" })).toBeInTheDocument();
    expect(screen.queryByText("You're all caught up")).not.toBeInTheDocument();
  });

  it("says you are caught up when there is nothing to show", async () => {
    server.use(
      http.get("*/notifications", () =>
        HttpResponse.json({
          success: true,
          data: [],
          meta: { page: 1, limit: 20, total: 0, totalPages: 0 },
        }),
      ),
    );

    renderList();

    expect(await screen.findByText("You're all caught up")).toBeInTheDocument();
  });
});
