import type { Supplier } from "./api/suppliers.api";

export type SheetMode = { type: "add" } | { type: "edit"; supplier: Supplier };

export type SupplierStatusFilter = "active" | "inactive";
