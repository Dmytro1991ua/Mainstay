import { describe, expect, it } from "vitest";

import { toUpdatedText } from "./to-updated-text";

describe("toUpdatedText", () => {
  it("sends the new text", () => {
    expect(toUpdatedText("new", "old")).toBe("new");
  });

  it("sends an empty string to clear text that was there", () => {
    expect(toUpdatedText("", "old")).toBe("");
  });

  it("sends nothing when there was no text to clear", () => {
    expect(toUpdatedText("", null)).toBeUndefined();
  });
});
