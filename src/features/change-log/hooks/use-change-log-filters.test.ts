import { renderHook } from "@testing-library/react";
import { format, subDays } from "date-fns";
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
      from: format(subDays(new Date(), 30), "yyyy-MM-dd"),
    });
  });

  it("asks for exactly the range that was picked", () => {
    const { result } = setup({ from: "2026-12-01", to: "2026-12-05" });

    expect(result.current.queryFilters).toEqual({ from: "2026-12-01", to: "2026-12-05" });
    expect(result.current.range?.from?.getDate()).toBe(1);
    expect(result.current.range?.to?.getDate()).toBe(5);
  });

  it("keeps the default window off when only an end date is picked", () => {
    const { result } = setup({ to: "2026-12-05" });

    expect(result.current.queryFilters).toEqual({ to: "2026-12-05" });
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
