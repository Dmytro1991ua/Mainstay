import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { useAuthStore } from "@/shared/stores/auth-store";
import { server } from "@/test/msw/server";

import { InventoryDetailPage } from "./InventoryDetailPage";

import type { ReactNode } from "react";

vi.mock("@tanstack/react-router", () => ({
  useNavigate: () => vi.fn(),
  Link: ({ children }: { children: ReactNode }) => <a href="/inventory">{children}</a>,
}));

const renderPageWithStatus = (status: number) => {
  server.use(http.get("*/inventory/item-1", () => new HttpResponse(null, { status })));
  render(
    <QueryClientProvider
      client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}
    >
      <InventoryDetailPage itemId="item-1" />
    </QueryClientProvider>,
  );
};

describe("inventory detail page load errors", () => {
  beforeEach(() =>
    useAuthStore
      .getState()
      .setSession("token", { id: "user-1", roles: ["MANAGER"] } as Parameters<
        ReturnType<typeof useAuthStore.getState>["setSession"]
      >[1]),
  );

  it("says the item is not found on 404", async () => {
    renderPageWithStatus(404);

    expect(await screen.findByRole("heading", { name: "Item not found" })).toBeInTheDocument();
  });

  it("says the load failed on a server error", async () => {
    renderPageWithStatus(500);

    expect(await screen.findByRole("heading", { name: "Couldn't load item" })).toBeInTheDocument();
    expect(screen.queryByText("Item not found")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Retry" })).toBeInTheDocument();
  });
});
