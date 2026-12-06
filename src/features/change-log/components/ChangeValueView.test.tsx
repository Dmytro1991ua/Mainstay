import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { describe, expect, it, vi } from "vitest";

import { useAuthStore } from "@/shared/stores/auth-store";
import { server } from "@/test/msw/server";

import { ChangeValueView } from "./ChangeValueView";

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

const USER_ID = "11111111-1111-4111-8111-111111111111";

const renderValue = (value: Parameters<typeof ChangeValueView>[0]["value"]) => {
  useAuthStore
    .getState()
    .setSession("token", { id: "me", roles: ["MANAGER"] } as Parameters<
      ReturnType<typeof useAuthStore.getState>["setSession"]
    >[1]);
  server.use(
    http.get("*/users", () =>
      HttpResponse.json({
        success: true,
        data: [{ id: USER_ID, userName: "dana_lee" }],
        meta: { page: 1, pages: 1, total: 1, limit: 20 },
      }),
    ),
    http.get("*/change-log/filters", () =>
      HttpResponse.json({
        success: true,
        data: { actions: [], entityTypes: [], users: [] },
      }),
    ),
  );

  render(
    <QueryClientProvider
      client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}
    >
      <ChangeValueView value={value} />
    </QueryClientProvider>,
  );
};

describe("ChangeValueView", () => {
  it("shows plain text as it is", () => {
    renderValue({ type: "text", text: "Dock B" });

    expect(screen.getByText("Dock B")).toBeInTheDocument();
  });

  it("shows a person's name as a link to their page", async () => {
    renderValue({ type: "reference", kind: "user", id: USER_ID });

    const link = await screen.findByRole("link", { name: "Dana Lee" });
    expect(link).toHaveAttribute("href", `/users/${USER_ID}`);
  });

  it("says unknown user for a person who is not in any list", async () => {
    renderValue({ type: "reference", kind: "user", id: "99999999-9999-4999-8999-999999999999" });

    expect(await screen.findByText("Unknown user")).toBeInTheDocument();
  });

  it("links an asset to its page", () => {
    renderValue({ type: "reference", kind: "asset", id: "a1" });

    expect(screen.getByRole("link", { name: "Open asset" })).toHaveAttribute("href", "/assets/a1");
  });

  it("links a task to its page", () => {
    renderValue({ type: "reference", kind: "task", id: "t1" });

    expect(screen.getByRole("link", { name: "Open task" })).toHaveAttribute("href", "/tasks/t1");
  });

  it("shows a meter as plain text because it has no page", () => {
    renderValue({ type: "reference", kind: "meter", id: "m1" });

    expect(screen.getByText("Meter")).toBeInTheDocument();
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
  });
});
