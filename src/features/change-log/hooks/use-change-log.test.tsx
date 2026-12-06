import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderHook, waitFor } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";

import { server } from "@/test/msw/server";

import { useChangeLog, useChangeLogFilterOptions } from "./use-change-log";

import type { ChangeLogEntry } from "../api/change-log-api";
import type { ReactNode } from "react";

const entry: ChangeLogEntry = {
  id: "11111111-1111-4111-8111-111111111111",
  action: "UPDATE",
  entityType: "ASSET",
  entityId: "22222222-2222-4222-8222-222222222222",
  entityLabel: "Forklift 3",
  userId: "33333333-3333-4333-8333-333333333333",
  userName: "Dana",
  changes: [{ field: "location", oldValue: "Dock A", newValue: "Dock B" }],
  createdAt: "2026-12-01T10:00:00.000Z",
};

const wrapper = ({ children }: { children: ReactNode }) => (
  <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
    {children}
  </QueryClientProvider>
);

describe("useChangeLog", () => {
  it("sends the page size and only the filters that are set", async () => {
    let requestedQuery = "";
    server.use(
      http.get("*/change-log", ({ request }) => {
        requestedQuery = new URL(request.url).search;
        return HttpResponse.json({
          success: true,
          data: [entry],
          meta: { page: 1, pages: 1, total: 1, limit: 20 },
        });
      }),
    );

    const { result } = renderHook(() => useChangeLog({ action: "UPDATE", from: "2026-12-01" }), {
      wrapper,
    });

    await waitFor(() => expect(result.current.entries).toEqual([entry]));

    const params = new URLSearchParams(requestedQuery);
    expect(Object.fromEntries(params)).toEqual({
      page: "1",
      limit: "20",
      action: "UPDATE",
      from: "2026-12-01",
    });
    expect(result.current.total).toBe(1);
    expect(result.current.hasNextPage).toBe(false);
  });

  it("asks for the next page while the server reports more", async () => {
    server.use(
      http.get("*/change-log", ({ request }) => {
        const page = Number(new URL(request.url).searchParams.get("page"));
        return HttpResponse.json({
          success: true,
          data: [{ ...entry, id: `${page}${entry.id.slice(1)}` }],
          meta: { page, pages: 2, total: 2, limit: 1 },
        });
      }),
    );

    const { result } = renderHook(() => useChangeLog(), { wrapper });
    await waitFor(() => expect(result.current.hasNextPage).toBe(true));

    await result.current.fetchNextPage();

    await waitFor(() => expect(result.current.entries).toHaveLength(2));
    expect(result.current.hasNextPage).toBe(false);
  });

  it("reports a failed load", async () => {
    server.use(http.get("*/change-log", () => new HttpResponse(null, { status: 500 })));

    const { result } = renderHook(() => useChangeLog(), { wrapper });

    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(result.current.entries).toEqual([]);
  });
});

describe("useChangeLogFilterOptions", () => {
  it("returns the values the server offers for the filters", async () => {
    const options = {
      actions: ["CREATE", "UPDATE"],
      entityTypes: ["ASSET"],
      users: [{ id: entry.userId, userName: "Dana" }],
    };
    server.use(
      http.get("*/change-log/filters", () => HttpResponse.json({ success: true, data: options })),
    );

    const { result } = renderHook(() => useChangeLogFilterOptions(), { wrapper });

    await waitFor(() => expect(result.current.data).toEqual(options));
  });
});
