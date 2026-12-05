import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useTableStore } from "@/shared/stores/table-store";

import { useColumnVisibilityInTable } from "./use-column-visibility-in-table";

describe("useColumnVisibilityInTable", () => {
  it("ignores stored hiding of columns that can no longer be hidden", () => {
    useTableStore.getState().setColumnVisibility("users", {
      select: false,
      actions: false,
      email: false,
    });

    const { result } = renderHook(() => useColumnVisibilityInTable("users"));

    expect(result.current.columnVisibility).toEqual({ email: false });
  });
});
