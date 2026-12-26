import { describe, expect, it } from "vitest";

import { PillStatus } from "@/shared/ui/pill";

import { getInventoryStatus, getSupplierIdChange } from "./utils";

const SUPPLIER_A = "11111111-1111-4111-8111-111111111111";
const SUPPLIER_B = "22222222-2222-4222-8222-222222222222";

describe("getSupplierIdChange", () => {
  it("sends nothing when the supplier is unchanged, so a deactivated one can be kept", () => {
    expect(getSupplierIdChange(SUPPLIER_A, SUPPLIER_A)).toEqual({});
    expect(getSupplierIdChange("", null)).toEqual({});
  });

  it("sends the newly picked supplier", () => {
    expect(getSupplierIdChange(SUPPLIER_B, SUPPLIER_A)).toEqual({ supplierId: SUPPLIER_B });
    expect(getSupplierIdChange(SUPPLIER_A, null)).toEqual({ supplierId: SUPPLIER_A });
  });

  it("sends null when the supplier is cleared", () => {
    expect(getSupplierIdChange("", SUPPLIER_A)).toEqual({ supplierId: null });
  });
});

describe("getInventoryStatus", () => {
  it("treats zero and negative quantities as out of stock", () => {
    expect(getInventoryStatus(0, 5)).toBe(PillStatus.OutOfStock);
    expect(getInventoryStatus(-3, 5)).toBe(PillStatus.OutOfStock);
  });

  it("keeps low and normal stock as before", () => {
    expect(getInventoryStatus(2, 5)).toBe(PillStatus.LowStock);
    expect(getInventoryStatus(5, 5)).toBe(PillStatus.InStock);
  });
});
