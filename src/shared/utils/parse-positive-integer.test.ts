import { describe, expect, it } from "vitest";

import { parsePositiveInteger } from "./parse-positive-integer";

describe("parsePositiveInteger", () => {
  it("reads a whole number as typed", () => {
    expect(parsePositiveInteger("25")).toBe(25);
  });

  it.each(["", "0", "-5", "1.5", "1e3", " 2", "abc", "9007199254740993"])("refuses %j", (value) => {
    expect(parsePositiveInteger(value)).toBeNull();
  });
});
