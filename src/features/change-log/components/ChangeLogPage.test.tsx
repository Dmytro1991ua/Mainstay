import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { endOfDay, parseISO, startOfDay } from "date-fns";
import { http, HttpResponse } from "msw";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";

import { useAuthStore } from "@/shared/stores/auth-store";
import { server } from "@/test/msw/server";

import { ChangeLogPage } from "./ChangeLogPage";

import type { ChangeLogEntry, ChangeLogFilters } from "../api/change-log-api";
import type { ReactNode } from "react";

vi.mock("@tanstack/react-router", () => ({
  Link: ({ children }: { children: ReactNode }) => <a href="/">{children}</a>,
}));

const USER_ID = "11111111-1111-4111-8111-111111111111";

const entry: ChangeLogEntry = {
  id: "e1",
  action: "UPDATE",
  entityType: "ASSET",
  entityId: "a1",
  entityLabel: "Forklift 3",
  userId: USER_ID,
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

const Host = ({ initialSearch }: { initialSearch: ChangeLogFilters }) => {
  const [search, setSearch] = useState(initialSearch);

  return <ChangeLogPage search={search} onSetSearch={(updater) => setSearch(updater)} />;
};

const renderPageAs = (role: "MANAGER" | "TECHNICIAN", initialSearch: ChangeLogFilters = {}) => {
  useAuthStore
    .getState()
    .setSession("token", { id: "me", roles: [role] } as Parameters<
      ReturnType<typeof useAuthStore.getState>["setSession"]
    >[1]);

  render(
    <QueryClientProvider
      client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}
    >
      <Host initialSearch={initialSearch} />
    </QueryClientProvider>,
  );
};

const useCommonHandlers = () =>
  server.use(
    http.get("*/users", () =>
      HttpResponse.json({
        success: true,
        data: [],
        meta: { page: 1, pages: 1, total: 0, limit: 20 },
      }),
    ),
    http.get("*/change-log/filters", () =>
      HttpResponse.json({
        success: true,
        data: {
          actions: ["UPDATE"],
          entityTypes: ["ASSET"],
          users: [{ id: USER_ID, userName: "dana_lee" }],
        },
      }),
    ),
  );

describe("change log page", () => {
  it("tells technicians it is for managers without asking the server", () => {
    useCommonHandlers();
    const onRequest = vi.fn(() => page([]));
    server.use(http.get("*/change-log", onRequest));
    const onFilterRequest = vi.fn();
    server.use(
      http.get("*/change-log/filters", () => {
        onFilterRequest();
        return HttpResponse.json({ success: true, data: {} });
      }),
    );

    renderPageAs("TECHNICIAN");

    expect(screen.getByText("Managers only")).toBeInTheDocument();
    expect(onRequest).not.toHaveBeenCalled();
    expect(onFilterRequest).not.toHaveBeenCalled();
  });

  it("lists the changes for a manager, with a note on what is not recorded", async () => {
    useCommonHandlers();
    server.use(http.get("*/change-log", () => page([entry])));

    renderPageAs("MANAGER");

    expect(await screen.findByText("Forklift 3")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: /Forklift 3/ }));
    expect(screen.getByText("Dock B")).toBeInTheDocument();
    expect(screen.getByText(/Not recorded: reorders/)).toBeInTheDocument();
  });

  it("stops linking a record once the log shows it was deleted", async () => {
    useCommonHandlers();
    const deleted: ChangeLogEntry = { ...entry, id: "e3", action: "DELETE", entityLabel: "Gone" };
    const older: ChangeLogEntry = { ...entry, id: "e2", entityLabel: "Gone" };
    server.use(
      http.get("*/change-log", () => page([deleted, older, { ...entry, entityId: "a2" }])),
    );

    renderPageAs("MANAGER");

    expect(await screen.findAllByText("Gone")).toHaveLength(2);
    expect(screen.queryByRole("link", { name: "Gone" })).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Forklift 3" })).toBeInTheDocument();
  });

  it("offers a retry when the log fails to load", async () => {
    useCommonHandlers();
    let shouldFail = true;
    server.use(
      http.get("*/change-log", () =>
        shouldFail ? new HttpResponse(null, { status: 500 }) : page([entry]),
      ),
    );

    renderPageAs("MANAGER");

    expect(await screen.findByText("Couldn't load the change log")).toBeInTheDocument();

    shouldFail = false;
    await userEvent.click(screen.getByRole("button", { name: "Retry" }));

    expect(await screen.findByText("Forklift 3")).toBeInTheDocument();
  });
});

describe("change log page filters", () => {
  it("asks for the last 30 days when no range is picked, and says so when it is empty", async () => {
    useCommonHandlers();
    let requested = new URLSearchParams();
    server.use(
      http.get("*/change-log", ({ request }) => {
        requested = new URL(request.url).searchParams;
        return page([]);
      }),
    );

    renderPageAs("MANAGER");

    expect(await screen.findByText("No changes in the last 30 days")).toBeInTheDocument();
    expect(requested.get("from")).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/);
    expect(requested.get("to")).toBeNull();
    expect(screen.queryByRole("button", { name: "Clear filters" })).not.toBeInTheDocument();
  });

  it("sends the filters from the address and lets the user clear them", async () => {
    useCommonHandlers();
    const requests: URLSearchParams[] = [];
    server.use(
      http.get("*/change-log", ({ request }) => {
        requests.push(new URL(request.url).searchParams);
        return page([]);
      }),
    );

    renderPageAs("MANAGER", { action: "UPDATE", userId: USER_ID, from: "2026-12-01" });

    expect(await screen.findByText("No changes match these filters")).toBeInTheDocument();
    expect(Object.fromEntries(requests[0])).toMatchObject({
      action: "UPDATE",
      userId: USER_ID,
      from: startOfDay(parseISO("2026-12-01")).toISOString(),
    });

    await userEvent.click(screen.getAllByRole("button", { name: "Clear filters" })[0]);

    expect(await screen.findByText("No changes in the last 30 days")).toBeInTheDocument();
    expect(requests.at(-1)?.get("action")).toBeNull();
  });

  // The server reads a plain date as a UTC day, but the rows show local times: ask for local days.
  it("asks for the picked days as whole days in the viewer's time zone", async () => {
    useCommonHandlers();
    let requested = new URLSearchParams();
    server.use(
      http.get("*/change-log", ({ request }) => {
        requested = new URL(request.url).searchParams;
        return page([]);
      }),
    );

    renderPageAs("MANAGER", { from: "2026-12-10", to: "2026-12-10" });

    expect(await screen.findByText("No changes match these filters")).toBeInTheDocument();
    expect(requested.get("from")).toBe(startOfDay(parseISO("2026-12-10")).toISOString());
    expect(requested.get("to")).toBe(endOfDay(parseISO("2026-12-10")).toISOString());
  });

  it("drops a person from the address when the server no longer offers them", async () => {
    useCommonHandlers();
    const requests: URLSearchParams[] = [];
    server.use(
      http.get("*/change-log", ({ request }) => {
        requests.push(new URL(request.url).searchParams);
        return page([entry]);
      }),
    );

    renderPageAs("MANAGER", { userId: "77777777-7777-4777-8777-777777777777" });

    await waitFor(() => expect(requests.at(-1)?.get("userId")).toBeNull());
    expect(await screen.findByText("Forklift 3")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Clear filters" })).not.toBeInTheDocument();
  });

  it("keeps a person the server offers", async () => {
    useCommonHandlers();
    const requests: URLSearchParams[] = [];
    server.use(
      http.get("*/change-log", ({ request }) => {
        requests.push(new URL(request.url).searchParams);
        return page([entry]);
      }),
    );

    renderPageAs("MANAGER", { userId: USER_ID });

    expect(await screen.findByText("Forklift 3")).toBeInTheDocument();
    expect(await screen.findAllByText("Dana Lee")).not.toHaveLength(0);
    expect(requests.every((request) => request.get("userId") === USER_ID)).toBe(true);
  });

  it("still lists the changes when the filter choices fail to load", async () => {
    server.use(
      http.get("*/users", () =>
        HttpResponse.json({
          success: true,
          data: [],
          meta: { page: 1, pages: 1, total: 0, limit: 20 },
        }),
      ),
      http.get("*/change-log/filters", () => new HttpResponse(null, { status: 500 })),
      http.get("*/change-log", () => page([entry])),
    );

    renderPageAs("MANAGER");

    expect(await screen.findByText("Forklift 3")).toBeInTheDocument();
    screen.getAllByRole("combobox").forEach((select) => expect(select).toBeDisabled());
  });
});

describe("change log page paging", () => {
  const second = { ...entry, id: "e2", entityLabel: "Forklift 4" };
  const pageOf = (data: ChangeLogEntry[], number: number) =>
    HttpResponse.json({
      success: true,
      data,
      meta: { page: number, pages: 2, total: 2, limit: 1 },
    });

  const servePages = (secondPage: () => Response) => {
    server.use(
      http.get("*/change-log", ({ request }) =>
        new URL(request.url).searchParams.get("page") === "1" ? pageOf([entry], 1) : secondPage(),
      ),
    );
    renderPageAs("MANAGER");
  };

  // jsdom has no IntersectionObserver, so only the button can ask for more here.
  it("loads more on request when scrolling cannot", async () => {
    useCommonHandlers();
    servePages(() => pageOf([second], 2));

    await userEvent.click(await screen.findByRole("button", { name: "Load more" }));

    expect(await screen.findByText("Forklift 4")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Load more" })).not.toBeInTheDocument();
  });

  // A disabled button drops keyboard focus to the top of the page, so it only reports being busy.
  it("keeps keyboard focus on the button while a page loads, and ignores presses meanwhile", async () => {
    const onSecondPage = vi.fn();
    useCommonHandlers();
    server.use(
      http.get("*/change-log", async ({ request }) => {
        if (new URL(request.url).searchParams.get("page") === "1") return pageOf([entry], 1);
        onSecondPage();
        await new Promise((resolve) => setTimeout(resolve, 200));
        return pageOf([second], 2);
      }),
    );
    renderPageAs("MANAGER");

    const button = await screen.findByRole("button", { name: "Load more" });
    button.focus();
    await userEvent.click(button);

    expect(button).toHaveAttribute("aria-disabled", "true");
    expect(button).not.toBeDisabled();
    expect(button).toHaveFocus();

    await userEvent.click(button);
    await screen.findByText("Forklift 4");
    expect(onSecondPage).toHaveBeenCalledTimes(1);
  });

  it("moves keyboard focus to the first new entry when the button goes away", async () => {
    useCommonHandlers();
    servePages(() => pageOf([second], 2));

    const button = await screen.findByRole("button", { name: "Load more" });
    button.focus();
    await userEvent.keyboard("{Enter}");

    await screen.findByText("Forklift 4");
    expect(screen.queryByRole("button", { name: "Load more" })).not.toBeInTheDocument();
    await waitFor(() => expect(screen.getByRole("button", { name: /Forklift 4/ })).toHaveFocus());
  });

  it("says a later page failed and retries it", async () => {
    let isFailing = true;
    useCommonHandlers();
    servePages(() => (isFailing ? new HttpResponse(null, { status: 500 }) : pageOf([second], 2)));

    await userEvent.click(await screen.findByRole("button", { name: "Load more" }));
    expect(await screen.findByText("Couldn't load more changes.")).toBeInTheDocument();
    expect(screen.getByText("Forklift 3")).toBeInTheDocument();

    isFailing = false;
    await userEvent.click(screen.getByRole("button", { name: "Retry" }));

    expect(await screen.findByText("Forklift 4")).toBeInTheDocument();
  });

  it("shows an entry once when a newer change pushes it onto the next page", async () => {
    useCommonHandlers();
    servePages(() => pageOf([entry, second], 2));

    await userEvent.click(await screen.findByRole("button", { name: "Load more" }));

    expect(await screen.findByText("Forklift 4")).toBeInTheDocument();
    expect(screen.getAllByText("Forklift 3")).toHaveLength(1);
  });
});
