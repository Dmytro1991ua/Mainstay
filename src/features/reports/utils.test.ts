import { describe, expect, it } from "vitest";

import {
  countRatedTasks,
  formatCompactMoney,
  formatOnTimePercent,
  formatOnTimeRule,
  getBarPercent,
  getOnTimeRowName,
  getOnTimeTone,
  hasScheduledTasks,
  isOnTimeGrouping,
  toApiDate,
} from "./utils";

import type { OnTimeFigures, OnTimeRow } from "./api/reports.api";

describe("toApiDate", () => {
  it("keeps the picked day, whatever the time zone offset", () => {
    // Local midnight and local end of day are the same calendar day.
    expect(toApiDate(new Date(2026, 9, 29, 0, 0, 0))).toBe("2026-10-29");
    expect(toApiDate(new Date(2026, 9, 29, 23, 59, 59))).toBe("2026-10-29");
  });

  it("pads single-digit months and days", () => {
    expect(toApiDate(new Date(2026, 0, 5))).toBe("2026-01-05");
  });
});

describe("formatCompactMoney", () => {
  it("shortens large amounts for chart axes", () => {
    expect(formatCompactMoney(9800)).toBe("$9.8K");
    expect(formatCompactMoney(0)).toBe("$0");
    expect(formatCompactMoney(1_250_000)).toBe("$1.3M");
  });
});

describe("getBarPercent", () => {
  it("sizes a row against the largest", () => {
    expect(getBarPercent(500, 1000)).toBe(50);
    expect(getBarPercent(1000, 1000)).toBe(100);
  });

  it("keeps a sliver for a tiny non-zero row, and none for zero", () => {
    expect(getBarPercent(1, 100_000)).toBe(2);
    expect(getBarPercent(0, 1000)).toBe(0);
    expect(getBarPercent(5, 0)).toBe(0);
  });
});

const figures = (overrides: Partial<OnTimeFigures> = {}): OnTimeFigures => ({
  onTime: 0,
  late: 0,
  missed: 0,
  stillOpen: 0,
  onTimePercent: null,
  ...overrides,
});

describe("formatOnTimePercent", () => {
  it("keeps at most one decimal and drops a trailing zero", () => {
    expect(formatOnTimePercent(84.4)).toBe("84.4%");
    expect(formatOnTimePercent(100)).toBe("100%");
    expect(formatOnTimePercent(0)).toBe("0%");
  });

  it("shows a dash when no task has reached its deadline", () => {
    expect(formatOnTimePercent(null)).toBe("—");
  });
});

describe("getOnTimeTone", () => {
  it("rates by the good and fair thresholds, inclusive", () => {
    expect(getOnTimeTone(100)).toBe("good");
    expect(getOnTimeTone(90)).toBe("good");
    expect(getOnTimeTone(89.9)).toBe("fair");
    expect(getOnTimeTone(75)).toBe("fair");
    expect(getOnTimeTone(74.9)).toBe("poor");
    expect(getOnTimeTone(0)).toBe("poor");
  });

  it("leaves a missing rate unrated, not poor", () => {
    expect(getOnTimeTone(null)).toBe("unrated");
  });
});

describe("isOnTimeGrouping", () => {
  it("accepts only the groupings the server supports", () => {
    expect(isOnTimeGrouping("asset")).toBe(true);
    expect(isOnTimeGrouping("technician")).toBe(true);
    expect(isOnTimeGrouping("supplier")).toBe(false);
    expect(isOnTimeGrouping("")).toBe(false);
  });
});

describe("formatOnTimeRule", () => {
  it("states the allowed delay with the right plural", () => {
    expect(formatOnTimeRule(3)).toBe("Done within 3 days of the due day");
    expect(formatOnTimeRule(1)).toBe("Done within 1 day of the due day");
  });
});

describe("countRatedTasks and hasScheduledTasks", () => {
  it("rates on-time, late and missed tasks but not those still open", () => {
    expect(countRatedTasks(figures({ onTime: 38, late: 5, missed: 2, stillOpen: 4 }))).toBe(45);
  });

  it("treats a range with only open tasks as having scheduled tasks", () => {
    expect(hasScheduledTasks(figures({ stillOpen: 1 }))).toBe(true);
  });

  it("treats a range with no tasks at all as empty", () => {
    expect(hasScheduledTasks(figures())).toBe(false);
  });
});

describe("getOnTimeRowName", () => {
  const row = (name: string | null): OnTimeRow => ({ ...figures(), id: null, name });

  it("uses the asset or technician name", () => {
    expect(getOnTimeRowName(row("Boiler 2"), "asset")).toBe("Boiler 2");
  });

  it("names the row of tasks with no asset or no assignee", () => {
    expect(getOnTimeRowName(row(null), "asset")).toBe("No asset");
    expect(getOnTimeRowName(row(null), "technician")).toBe("Unassigned");
  });
});
