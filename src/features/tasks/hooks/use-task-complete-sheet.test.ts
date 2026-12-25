import { describe, expect, it } from "vitest";

import type { InventoryItem } from "@/features/inventory/api/inventory.api";

import { getStockLevel } from "./use-task-complete-sheet";

const buildItem = (quantity: number): InventoryItem =>
  ({ quantity, minStockLevel: 5 }) as InventoryItem;

describe("getStockLevel", () => {
  it("treats zero and negative quantities as out of stock, not low", () => {
    expect(getStockLevel(buildItem(0))).toEqual({ isOutOfStock: true, isLowStock: false });
    expect(getStockLevel(buildItem(-2))).toEqual({ isOutOfStock: true, isLowStock: false });
  });

  it("flags low stock at or below the minimum level", () => {
    expect(getStockLevel(buildItem(5))).toEqual({ isOutOfStock: false, isLowStock: true });
    expect(getStockLevel(buildItem(6))).toEqual({ isOutOfStock: false, isLowStock: false });
  });
});
