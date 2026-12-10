import { describe, expect, it } from "vitest";

import { validateChangeLogSearch } from "./search";

const USER_ID = "11111111-1111-4111-8111-111111111111";

describe("validateChangeLogSearch", () => {
  it("keeps every filter the server accepts", () => {
    const search = {
      action: "UPDATE",
      entityType: "ASSET",
      userId: USER_ID,
      from: "2026-12-01",
      to: "2026-12-31",
    };

    expect(validateChangeLogSearch(search)).toEqual(search);
  });

  it("drops a date that does not exist", () => {
    expect(validateChangeLogSearch({ from: "2026-13-45", to: "2026-02-30" })).toEqual({});
    expect(validateChangeLogSearch({ from: "2026-02-28" })).toEqual({ from: "2026-02-28" });
  });

  it("drops a value the server would refuse and keeps the rest", () => {
    expect(
      validateChangeLogSearch({
        action: "EXPLODE",
        entityType: 5,
        userId: "not-an-id",
        from: "yesterday",
        to: "2026-12-31",
      }),
    ).toEqual({ to: "2026-12-31" });
  });

  it("puts a reversed date range the right way round", () => {
    expect(validateChangeLogSearch({ from: "2026-12-05", to: "2026-12-01" })).toEqual({
      from: "2026-12-01",
      to: "2026-12-05",
    });
  });

  it("accepts an empty address", () => {
    expect(validateChangeLogSearch({})).toEqual({});
  });
});
