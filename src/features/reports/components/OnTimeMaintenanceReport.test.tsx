import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { differenceInCalendarDays, parseISO } from "date-fns";
import { http, HttpResponse } from "msw";
import { useState } from "react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

import { useTableStore } from "@/shared/stores/table-store";
import type { TableUrlState } from "@/shared/ui/data-table";
import { server } from "@/test/msw/server";

import { OnTimeMaintenanceReport } from "./OnTimeMaintenanceReport";

import type { OnTimeFigures, OnTimeGrouping, OnTimeRow } from "../api/reports.api";
import type { ReactNode } from "react";

vi.mock("@tanstack/react-router", () => ({
  Link: ({ children, to }: { children: ReactNode; to: string }) => <a href={to}>{children}</a>,
}));

const REPORT_URL = "*/reports/maintenance-compliance";

const figures = (overrides: Partial<OnTimeFigures> = {}): OnTimeFigures => ({
  onTime: 0,
  late: 0,
  missed: 0,
  stillOpen: 0,
  onTimePercent: null,
  ...overrides,
});

const row = (id: string | null, name: string | null, overrides: Partial<OnTimeFigures>) => ({
  id,
  name,
  ...figures(overrides),
});

type ReportReply = {
  groupBy?: OnTimeGrouping;
  summary?: OnTimeFigures;
  rows?: OnTimeRow[];
  allowedDelayDays?: number;
  page?: number;
  pages?: number;
};

const reply = ({
  groupBy = "asset",
  summary = figures({ onTime: 38, late: 5, missed: 2, stillOpen: 4, onTimePercent: 84.4 }),
  rows = [],
  allowedDelayDays = 3,
  page = 1,
  pages = 1,
}: ReportReply) =>
  HttpResponse.json({
    success: true,
    data: {
      from: "2026-09-14T00:00:00.000Z",
      to: "2026-12-13T23:59:59.999Z",
      groupBy,
      allowedDelayDays,
      summary,
      rows,
    },
    meta: { total: rows.length * pages, page, limit: 25, pages },
  });

const Host = () => {
  const [tableState, setTableState] = useState<TableUrlState>({});

  return (
    <OnTimeMaintenanceReport
      tableState={tableState}
      onSetTableState={(updater) => setTableState(updater)}
    />
  );
};

const renderReport = () =>
  render(
    <QueryClientProvider
      client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}
    >
      <Host />
    </QueryClientProvider>,
  );

beforeAll(() => {
  // Radix Select needs these pointer and scroll APIs, which jsdom does not provide.
  Element.prototype.hasPointerCapture = () => false;
  Element.prototype.releasePointerCapture = () => undefined;
  Element.prototype.scrollIntoView = () => undefined;
});

afterEach(() => useTableStore.setState({ columnVisibility: {} }));

describe("on-time maintenance report", () => {
  it("asks for the last 90 days by asset, as plain dates, a page at a time", async () => {
    const onRequest = vi.fn((_: URL) => undefined);
    server.use(
      http.get(REPORT_URL, ({ request }) => {
        onRequest(new URL(request.url));

        return reply({});
      }),
    );

    renderReport();

    await screen.findByText("84.4%");
    const url = onRequest.mock.calls[0][0];
    const from = url.searchParams.get("from") ?? "";
    const to = url.searchParams.get("to") ?? "";

    expect(from).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(to).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(differenceInCalendarDays(parseISO(to), parseISO(from))).toBe(90);
    expect(url.searchParams.get("groupBy")).toBe("asset");
    expect(url.searchParams.get("limit")).toBe("25");
  });

  it("shows the totals, the server's deadline rule and one row per asset", async () => {
    server.use(
      http.get(REPORT_URL, () =>
        reply({
          allowedDelayDays: 2,
          rows: [
            row("a1", "Boiler 2", { onTime: 1, late: 2, missed: 3, onTimePercent: 16.7 }),
            row(null, null, { stillOpen: 2 }),
          ],
        }),
      ),
    );

    renderReport();

    expect(await screen.findByText("38 of 45 tasks")).toBeInTheDocument();
    expect(screen.getByText(/Done within 2 days of the due day counts as on time/)).toBeVisible();
    expect(screen.queryByText(/whoever they're assigned to now/)).not.toBeInTheDocument();
    expect(screen.getByRole("columnheader", { name: "Asset" })).toBeInTheDocument();

    const boilerRow = screen.getByRole("row", { name: /Boiler 2/ });
    expect(within(boilerRow).getByText("16.7%")).toBeInTheDocument();
    const noAssetRow = screen.getByRole("row", { name: /No asset/ });
    expect(within(noAssetRow).getByText("—")).toBeInTheDocument();

    expect(screen.queryByPlaceholderText(/search/i)).not.toBeInTheDocument();
  });

  it("regroups by technician and explains that tasks count for the current assignee", async () => {
    const onGrouping = vi.fn((_: string | null) => undefined);
    server.use(
      http.get(REPORT_URL, ({ request }) => {
        const groupBy = new URL(request.url).searchParams.get("groupBy");
        onGrouping(groupBy);

        return groupBy === "technician"
          ? reply({ groupBy, rows: [row(null, null, { onTime: 1, onTimePercent: 100 })] })
          : reply({ rows: [row("a1", "Boiler 2", { onTime: 1, onTimePercent: 100 })] });
      }),
    );
    const user = userEvent.setup();

    renderReport();
    await screen.findByText("Boiler 2");

    await user.click(screen.getByRole("combobox"));
    await user.click(await screen.findByRole("option", { name: "By technician" }));

    expect(await screen.findByText("Unassigned")).toBeInTheDocument();
    expect(screen.getByRole("columnheader", { name: "Technician" })).toBeInTheDocument();
    expect(screen.getByText(/whoever they're assigned to now/)).toBeInTheDocument();
    expect(onGrouping).toHaveBeenLastCalledWith("technician");
  });

  it("shows no rate yet when every task is still open", async () => {
    server.use(
      http.get(REPORT_URL, () =>
        reply({
          summary: figures({ stillOpen: 3 }),
          rows: [row("a1", "Boiler 2", { stillOpen: 3 })],
        }),
      ),
    );

    renderReport();

    expect(await screen.findByText("No task has reached its deadline yet")).toBeInTheDocument();
  });

  it("points to recurring tasks when the range has no scheduled task", async () => {
    server.use(http.get(REPORT_URL, () => reply({ summary: figures() })));

    renderReport();

    expect(await screen.findByText("No scheduled maintenance in this range")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Open recurring tasks" })).toHaveAttribute(
      "href",
      "/recurring-tasks",
    );
    expect(screen.queryByRole("table")).not.toBeInTheDocument();
  });

  it("offers a retry when the report fails, and shows it once the server answers", async () => {
    let shouldFail = true;
    server.use(
      http.get(REPORT_URL, () =>
        shouldFail ? HttpResponse.json({ success: false }, { status: 500 }) : reply({}),
      ),
    );
    const user = userEvent.setup();

    renderReport();

    const retry = await screen.findByRole("button", { name: "Retry" });
    shouldFail = false;
    await user.click(retry);

    await waitFor(() => expect(screen.getByText("84.4%")).toBeInTheDocument());
  });
});
