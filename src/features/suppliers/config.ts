import type { FilterConfig } from "@/shared/ui/data-table";

import type { SupplierStatusFilter } from "./types";
import type { SupplierFormValues } from "./validation";

export const SUPPLIERS_PAGE_SIZE = 25;

// The server's limits, so the form refuses what the server would.
export const SUPPLIER_NAME_MAX_LENGTH = 200;
export const SUPPLIER_CONTACT_NAME_MAX_LENGTH = 100;
export const SUPPLIER_PHONE_MAX_LENGTH = 50;
export const SUPPLIER_EMAIL_MAX_LENGTH = 254;
export const SUPPLIER_NOTES_MAX_LENGTH = 1000;

export const SUPPLIER_STATUS_IS_ACTIVE: Record<SupplierStatusFilter, boolean> = {
  active: true,
  inactive: false,
};

export const SUPPLIER_FILTER_CONFIG: FilterConfig[] = [
  {
    id: "status",
    label: "Status",
    type: "single",
    options: [
      { value: "active", label: "Active" },
      { value: "inactive", label: "Inactive" },
    ] satisfies { value: SupplierStatusFilter; label: string }[],
  },
];

export type SupplierFieldConfig = {
  name: Exclude<keyof SupplierFormValues, "notes">;
  label: string;
  type?: string;
  placeholder: string;
};

export const SUPPLIER_FORM_FIELDS: SupplierFieldConfig[] = [
  { name: "name", label: "Name", placeholder: "e.g. Acme Industrial Supply" },
  { name: "contactName", label: "Contact name", placeholder: "e.g. Dana Whitfield" },
  { name: "phone", label: "Phone", type: "tel", placeholder: "e.g. +1 555 0100" },
  { name: "email", label: "Email", type: "email", placeholder: "orders@supplier.com" },
];
