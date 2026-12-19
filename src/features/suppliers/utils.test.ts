import { describe, expect, it } from "vitest";

import { buildSupplierParams, toCreateSupplierInput, toUpdateSupplierInput } from "./utils";
import { supplierFormSchema } from "./validation";

const values = {
  name: "Acme Supplies",
  contactName: "",
  phone: "+1 555 0100",
  email: "",
  notes: "",
};

describe("buildSupplierParams", () => {
  it("lists by name A to Z by default", () => {
    expect(buildSupplierParams({}, undefined)).toMatchObject({
      sortBy: "name",
      sortOrder: "asc",
      isActive: undefined,
      search: undefined,
    });
  });

  it("maps the status filter to isActive", () => {
    expect(buildSupplierParams({ filters: { status: ["active"] } }, undefined).isActive).toBe(true);
    expect(buildSupplierParams({ filters: { status: ["inactive"] } }, undefined).isActive).toBe(
      false,
    );
  });

  it("ignores a status value it does not know", () => {
    expect(
      buildSupplierParams({ filters: { status: ["archived"] } }, undefined).isActive,
    ).toBeUndefined();
    expect(
      buildSupplierParams({ filters: { status: ["constructor"] } }, undefined).isActive,
    ).toBeUndefined();
  });

  it("keeps A to Z when the sort names a column the server can't sort by", () => {
    expect(
      buildSupplierParams({ sorting: [{ id: "itemCount", desc: true }] }, undefined).sortOrder,
    ).toBe("asc");
  });

  it("sorts by name in either direction and passes the search", () => {
    expect(buildSupplierParams({ sorting: [{ id: "name", desc: true }] }, "acme")).toMatchObject({
      sortOrder: "desc",
      search: "acme",
    });
  });
});

describe("supplier payloads", () => {
  it("leaves empty fields out when creating, since the server refuses empty strings", () => {
    expect(toCreateSupplierInput(values)).toEqual({
      name: "Acme Supplies",
      contactName: undefined,
      phone: "+1 555 0100",
      email: undefined,
      notes: undefined,
    });
  });

  it("clears empty fields when updating", () => {
    expect(toUpdateSupplierInput(values)).toEqual({
      name: "Acme Supplies",
      contactName: null,
      phone: "+1 555 0100",
      email: null,
      notes: null,
    });
  });
});

describe("supplierFormSchema", () => {
  it("requires a name and trims the fields", () => {
    expect(supplierFormSchema.safeParse({ ...values, name: "   " }).success).toBe(false);
    expect(supplierFormSchema.parse({ ...values, name: "  Acme  " }).name).toBe("Acme");
  });

  it("accepts an empty email but refuses a malformed one", () => {
    expect(supplierFormSchema.safeParse(values).success).toBe(true);
    expect(supplierFormSchema.safeParse({ ...values, email: "not-an-email" }).success).toBe(false);
  });

  it("refuses what the server would refuse as too long", () => {
    expect(supplierFormSchema.safeParse({ ...values, name: "x".repeat(200) }).success).toBe(true);
    expect(supplierFormSchema.safeParse({ ...values, name: "x".repeat(201) }).success).toBe(false);
    expect(supplierFormSchema.safeParse({ ...values, phone: "1".repeat(51) }).success).toBe(false);
  });
});
