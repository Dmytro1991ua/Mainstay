import { renderHook } from "@testing-library/react";
import { endOfDay, parseISO, startOfDay, subDays } from "date-fns";
import { describe, expect, it, vi } from "vitest";

import { useChangeLogFilters } from "./use-change-log-filters";

import type { ChangeLogFilters } from "../api/change-log-api";

const setup = (search: ChangeLogFilters) => {
  const onSetSearch = vi.fn();
  const { result } = renderHook(() => useChangeLogFilters(search, onSetSearch));
  const applied = (): ChangeLogFilters => onSetSearch.mock.lastCall?.[0](search);

  return { result, applied };
};

describe("useChangeLogFilters", () => {
  it("asks for the last 30 days when no range is picked", () => {
    const { result } = setup({ action: "UPDATE" });

    expect(result.current.range).toBeUndefined();
    expect(result.current.queryFilters).toEqual({
      action: "UPDATE",
      from: startOfDay(subDays(new Date(), 30)).toISOString(),
    });
  });

  it("asks for the picked days as whole days in the viewer's time zone", () => {
    const { result } = setup({ from: "2026-12-01", to: "2026-12-05" });

    expect(result.current.queryFilters).toEqual({
      from: startOfDay(parseISO("2026-12-01")).toISOString(),
      to: endOfDay(parseISO("2026-12-05")).toISOString(),
    });
    expect(result.current.range?.from?.getDate()).toBe(1);
    expect(result.current.range?.to?.getDate()).toBe(5);
  });

  it("starts and ends a picked day where the viewer is, not in UTC", () => {
    const originalZone = process.env.TZ;
    process.env.TZ = "Pacific/Kiritimati";

    try {
      const { result } = setup({ from: "2026-12-10", to: "2026-12-10" });

      expect(result.current.queryFilters).toEqual({
        from: "2026-12-09T10:00:00.000Z",
        to: "2026-12-10T09:59:59.999Z",
      });
    } finally {
      if (originalZone === undefined) delete process.env.TZ;
      else process.env.TZ = originalZone;
    }
  });

  it("keeps the default window off when only an end date is picked", () => {
    const { result } = setup({ to: "2026-12-05" });

    expect(result.current.queryFilters).toEqual({
      to: endOfDay(parseISO("2026-12-05")).toISOString(),
    });
  });

  it("does not count the default window as a filter", () => {
    expect(setup({}).result.current.hasActiveFilters).toBe(false);
    expect(setup({ userId: "u1" }).result.current.hasActiveFilters).toBe(true);
  });

  it("changes one filter and leaves the others", () => {
    const { result, applied } = setup({ action: "UPDATE", userId: "u1" });

    result.current.setEntityType("TASK");

    expect(applied()).toEqual({ action: "UPDATE", userId: "u1", entityType: "TASK" });
  });

  it("writes a picked range as plain dates, and clears it with none", () => {
    const { result, applied } = setup({ from: "2026-12-01", action: "UPDATE" });

    result.current.setRange({ from: new Date(2026, 11, 2), to: new Date(2026, 11, 9) });
    expect(applied()).toEqual({ action: "UPDATE", from: "2026-12-02", to: "2026-12-09" });

    result.current.setRange(undefined);
    expect(applied()).toEqual({ action: "UPDATE", from: undefined, to: undefined });
  });

  it("clears everything", () => {
    const { result, applied } = setup({ action: "UPDATE", from: "2026-12-01" });

    result.current.clearFilters();

    expect(applied()).toEqual({});
  });
});
