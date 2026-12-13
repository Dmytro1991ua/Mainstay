import { describe, expect, it } from "vitest";

import { getUserDisplayName, getUserStatusLabel, hasAvailability } from "./utils";

import type { UserTableRow } from "./config";

const technician: UserTableRow = {
  id: "u1",
  email: "sam@example.com",
  role: "TECHNICIAN",
  source: "user",
  userName: "sam",
  displayStatus: "ACTIVE",
  availability: null,
};

describe("getUserStatusLabel", () => {
  it("uses the status badge label", () => {
    expect(getUserStatusLabel(technician)).toBe("Active");
  });

  it("calls an expired invite Expired", () => {
    expect(
      getUserStatusLabel({
        ...technician,
        source: "invite",
        displayStatus: "PENDING",
        isExpired: true,
      }),
    ).toBe("Expired");
  });

  it("keeps a pending invite that has not expired as Pending", () => {
    expect(
      getUserStatusLabel({
        ...technician,
        source: "invite",
        displayStatus: "PENDING",
        isExpired: false,
      }),
    ).toBe("Pending");
  });
});

describe("getUserDisplayName", () => {
  it("shows the formatted name the table shows", () => {
    expect(getUserDisplayName("john_smith")).toBe("John Smith");
  });

  it("calls a user with no name yet a pending invite", () => {
    expect(getUserDisplayName(null)).toBe("Pending invite");
  });
});

describe("hasAvailability", () => {
  it("is true only for technicians with an account", () => {
    expect(hasAvailability(technician)).toBe(true);
    expect(hasAvailability({ ...technician, role: "MANAGER" })).toBe(false);
    expect(hasAvailability({ ...technician, source: "invite" })).toBe(false);
  });
});
