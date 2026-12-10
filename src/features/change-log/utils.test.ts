import { describe, expect, it } from "vitest";

import {
  formatChangeValue,
  getActionFilterOptions,
  getActorLabel,
  getEntityTypeFilterOptions,
  getFieldChangeFlag,
  getFieldChangeValues,
  getFieldLabel,
  getUserFilterOptions,
} from "./utils";

const text = (value: string) => ({ type: "text", text: value });

describe("getFieldLabel", () => {
  it("uses a readable label for a known field", () => {
    expect(getFieldLabel("assignedTo")).toBe("Assignee");
    expect(getFieldLabel("warrantyExpiresAt")).toBe("Warranty expires");
  });

  it("builds a label from the name of a field it does not know", () => {
    expect(getFieldLabel("nextServiceWindow")).toBe("Next Service Window");
  });
});

describe("formatChangeValue", () => {
  it("shows a dash for a value that was not set", () => {
    expect(formatChangeValue("location", null)).toEqual(text("—"));
    expect(formatChangeValue("location", undefined)).toEqual(text("—"));
  });

  it("shows text, including text that looks like a code, as it was typed", () => {
    expect(formatChangeValue("name", "UPS")).toEqual(text("UPS"));
    expect(formatChangeValue("serialNumber", "HVAC-001")).toEqual(text("HVAC-001"));
  });

  it("turns a status or category code into a label", () => {
    expect(formatChangeValue("status", "IN_PROGRESS")).toEqual(text("In Progress"));
    expect(formatChangeValue("category", "IT_EQUIPMENT")).toEqual(text("IT Equipment"));
  });

  it("labels each role in a list", () => {
    expect(formatChangeValue("roles", ["ADMIN", "TECHNICIAN"])).toEqual(text("Admin, Technician"));
  });

  it("writes money with a currency sign and two decimals", () => {
    expect(formatChangeValue("unitCost", "12.5")).toEqual(text("$12.50"));
    expect(formatChangeValue("hourlyRate", "1250.00")).toEqual(text("$1,250.00"));
  });

  it("writes a date and a timestamp in the local time zone", () => {
    const noon = new Date(2026, 6, 20, 12, 0).toISOString();

    expect(formatChangeValue("dueDate", noon)).toEqual(text("Jul 20, 2026"));
    expect(formatChangeValue("startedAt", noon)).toEqual(text("Jul 20, 2026, 12:00 PM"));
  });

  it("writes a date without a time as the day that was entered, west of UTC too", () => {
    const originalZone = process.env.TZ;
    process.env.TZ = "America/New_York";

    try {
      expect(formatChangeValue("workedOn", "2026-07-20T00:00:00.000Z")).toEqual(
        text("Jul 20, 2026"),
      );
      expect(formatChangeValue("warrantyExpiresAt", "2026-07-20T00:00:00.000Z")).toEqual(
        text("Jul 20, 2026"),
      );
      expect(formatChangeValue("dueDate", "2026-07-20T00:00:00.000Z")).toEqual(
        text("Jul 20, 2026"),
      );
      expect(formatChangeValue("nextDueAt", "2026-07-20T00:00:00.000Z")).toEqual(
        text("Jul 20, 2026"),
      );
    } finally {
      if (originalZone === undefined) delete process.env.TZ;
      else process.env.TZ = originalZone;
    }
  });

  it("writes a user's name field like the rest of the app", () => {
    expect(formatChangeValue("userName", "aisha_johnson")).toEqual(text("Aisha Johnson"));
  });

  it("keeps a date it cannot read instead of failing", () => {
    expect(formatChangeValue("dueDate", "soon")).toEqual(text("soon"));
  });

  it("separates thousands in a number and writes a yes or no for a switch", () => {
    expect(formatChangeValue("quantity", 1250)).toEqual(text("1,250"));
    expect(formatChangeValue("quantity", 0)).toEqual(text("0"));
    expect(formatChangeValue("isActive", false)).toEqual(text("No"));
    expect(formatChangeValue("isActive", true)).toEqual(text("Yes"));
  });

  it("hands a person, asset, task or meter to the screen as a reference", () => {
    expect(formatChangeValue("assignedTo", "u1")).toEqual({
      type: "reference",
      kind: "user",
      id: "u1",
    });
    expect(formatChangeValue("assetId", "a1")).toEqual({
      type: "reference",
      kind: "asset",
      id: "a1",
    });
    expect(formatChangeValue("taskId", "t1")).toEqual({
      type: "reference",
      kind: "task",
      id: "t1",
    });
    expect(formatChangeValue("meterId", "m1")).toEqual({
      type: "reference",
      kind: "meter",
      id: "m1",
    });
  });

  it("never shows what the server hid", () => {
    expect(formatChangeValue("password", "[hidden]")).toEqual(text("Hidden"));
  });

  it("shows a field it does not know as plain text", () => {
    expect(formatChangeValue("brandNewField", "ACTIVE")).toEqual(text("ACTIVE"));
    expect(formatChangeValue("brandNewField", 5)).toEqual(text("5"));
  });
});

describe("getFieldChangeValues", () => {
  const change = { field: "location", oldValue: "Dock A", newValue: "Dock B" };

  it("shows both the old and the new value for an update", () => {
    expect(getFieldChangeValues("UPDATE", change)).toEqual({
      before: text("Dock A"),
      after: text("Dock B"),
    });
  });

  it("shows only the value that was set for a create", () => {
    expect(getFieldChangeValues("CREATE", { ...change, oldValue: null })).toEqual({
      after: text("Dock B"),
    });
  });

  it("shows only the value that was removed for a delete", () => {
    expect(getFieldChangeValues("DELETE", { ...change, newValue: null })).toEqual({
      before: text("Dock A"),
    });
  });

  it("shows a hidden password on the side where it existed", () => {
    const change = { field: "password", oldValue: "[hidden]", newValue: "[hidden]" };

    expect(getFieldChangeValues("UPDATE", change)).toEqual({
      before: text("Hidden"),
      after: text("Hidden"),
    });
    expect(getFieldChangeValues("DELETE", { ...change, newValue: null })).toEqual({
      before: text("Hidden"),
    });
    expect(getFieldChangeValues("CREATE", { ...change, oldValue: null })).toEqual({
      after: text("Hidden"),
    });
  });
});

describe("empty text", () => {
  it("reads like no value", () => {
    expect(formatChangeValue("supplier", "")).toEqual(text("—"));
    expect(getFieldChangeFlag("UPDATE", { field: "x", oldValue: "Acme", newValue: "" })).toBe(
      "CLEARED",
    );
    expect(getFieldChangeFlag("UPDATE", { field: "x", oldValue: "", newValue: "Acme" })).toBe(
      "ADDED",
    );
  });
});

describe("getFieldChangeFlag", () => {
  it("flags an update that set an empty field or emptied a filled one", () => {
    expect(getFieldChangeFlag("UPDATE", { field: "x", oldValue: null, newValue: "B" })).toBe(
      "ADDED",
    );
    expect(getFieldChangeFlag("UPDATE", { field: "x", newValue: 0 })).toBe("ADDED");
    expect(getFieldChangeFlag("UPDATE", { field: "x", oldValue: "A", newValue: null })).toBe(
      "CLEARED",
    );
  });

  it("adds nothing where the entry's tag already says it", () => {
    expect(getFieldChangeFlag("UPDATE", { field: "x", oldValue: "A", newValue: "B" })).toBeNull();
    expect(getFieldChangeFlag("CREATE", { field: "x", newValue: "A" })).toBeNull();
    expect(getFieldChangeFlag("DELETE", { field: "x", oldValue: "A" })).toBeNull();
  });
});

describe("getActorLabel", () => {
  it("names the person who made the change", () => {
    expect(getActorLabel({ userId: "u1", userName: "Dana" })).toBe("Dana");
  });

  it("writes a user name the way the rest of the app does", () => {
    expect(getActorLabel({ userId: "u1", userName: "dana_lee" })).toBe("Dana Lee");
    expect(getActorLabel({ userId: null, userName: "dana_lee" })).toBe(
      "Dana Lee (account deleted)",
    );
  });

  it("calls a change with no person a system change", () => {
    expect(getActorLabel({ userId: null, userName: null })).toBe("System");
  });

  it("keeps the name of a person whose account was deleted", () => {
    expect(getActorLabel({ userId: null, userName: "Dana" })).toBe("Dana (account deleted)");
  });
});

describe("filter options", () => {
  it("puts an option for everything first, then what the server offers", () => {
    expect(getActionFilterOptions(["CREATE", "DELETE"])).toEqual([
      { label: "All actions", value: "ALL" },
      { label: "Created", value: "CREATE" },
      { label: "Deleted", value: "DELETE" },
    ]);
    expect(getEntityTypeFilterOptions(["TASK_TIME_ENTRY"])).toEqual([
      { label: "All records", value: "ALL" },
      { label: "Time entry", value: "TASK_TIME_ENTRY" },
    ]);
  });

  it("names people the way the rest of the app does", () => {
    expect(getUserFilterOptions([{ id: "u1", userName: "dana_lee" }])).toEqual([
      { label: "All people", value: "ALL" },
      { label: "Dana Lee", value: "u1" },
    ]);
  });

  it("offers only the option for everything while the choices are not loaded", () => {
    expect(getActionFilterOptions()).toHaveLength(1);
    expect(getEntityTypeFilterOptions()).toHaveLength(1);
    expect(getUserFilterOptions()).toHaveLength(1);
  });
});
