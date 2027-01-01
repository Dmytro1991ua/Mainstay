import { describe, expect, it } from "vitest";

import { selectUserRoles, useAuthStore } from "./auth-store";

describe("selectUserRoles", () => {
  // A new array on every read makes a subscribed component re-render forever.
  it("returns the same empty list while signed out", () => {
    useAuthStore.getState().clearSession();

    expect(selectUserRoles(useAuthStore.getState())).toBe(selectUserRoles(useAuthStore.getState()));
  });
});
