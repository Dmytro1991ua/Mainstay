import { describe, expect, it } from "vitest";

import { buildCSVString, formatToCSVValue } from "./utils";

describe("formatToCSVValue", () => {
  it.each(['=HYPERLINK("http://x")', "+1+1", "-2+3", "@SUM(A1)", "\tcmd", "\rcmd"])(
    "makes text starting with a formula character show as plain text: %j",
    (value) => {
      expect(formatToCSVValue(value).startsWith("'")).toBe(true);
    },
  );

  it("escapes a formula and doubles its quotes", () => {
    expect(formatToCSVValue('=HYPERLINK("http://x")')).toBe('\'=HYPERLINK(""http://x"")');
  });

  it("keeps ordinary text, and formula characters later in the text, as they are", () => {
    expect(formatToCSVValue("Replace filter")).toBe("Replace filter");
    expect(formatToCSVValue("a=b, c-d @ 5")).toBe("a=b, c-d @ 5");
    expect(formatToCSVValue("")).toBe("");
  });

  it("keeps numbers as numbers, including negative ones", () => {
    expect(formatToCSVValue(-5)).toBe("-5");
    expect(formatToCSVValue(8.5)).toBe("8.5");
  });

  it("keeps money sent as text as a number, so Excel can still add it up", () => {
    expect(formatToCSVValue("-12.50")).toBe("-12.50");
    expect(formatToCSVValue("+3")).toBe("+3");
  });

  it("writes an empty cell for missing values", () => {
    expect(formatToCSVValue(undefined)).toBe("");
    expect(formatToCSVValue(null)).toBe("");
  });
});

describe("buildCSVString", () => {
  it("keeps an escaped formula inside one quoted cell", () => {
    const row = [formatToCSVValue("=1+1"), formatToCSVValue("ok")];
    expect(buildCSVString([row])).toBe('"\'=1+1","ok"');
  });
});
