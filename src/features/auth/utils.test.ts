import { describe, expect, it } from "vitest";

import { isOwnSitePath } from "./utils";

describe("isOwnSitePath", () => {
  it("accepts a path of this app, with its query", () => {
    expect(isOwnSitePath("/tasks?search=pump")).toBe(true);
  });

  it.each([
    "https://evil.example",
    "//evil.example",
    "//",
    "//[",
    "/\\evil.example",
    "/\t/evil.example",
    "javascript:alert(1)",
    "tasks",
    "",
  ])("refuses %s", (path) => {
    expect(isOwnSitePath(path)).toBe(false);
  });
});
