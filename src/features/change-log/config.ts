import type { ChangeLogAction, ChangeLogEntityType } from "./api/change-log-api";
import type { FieldChangeFlag, FieldKind } from "./types";

export const ACTION_LABELS: Record<ChangeLogAction, string> = {
  CREATE: "Created",
  UPDATE: "Updated",
  DELETE: "Deleted",
};

export const ENTITY_TYPE_LABELS: Record<ChangeLogEntityType, string> = {
  ASSET: "Asset",
  ASSET_DOWNTIME: "Downtime",
  TASK: "Task",
  TASK_TIME_ENTRY: "Time entry",
  RECURRING_TASK: "Schedule",
  USER: "User",
  INVENTORY_ITEM: "Inventory item",
  SUPPLIER: "Supplier",
};

// The server decides which fields it records, so these are not exhaustive on purpose:
// a field missing here still shows, with a label made from its name and as plain text.
export const FIELD_LABELS: Record<string, string> = {
  name: "Name",
  title: "Title",
  description: "Description",
  serialNumber: "Serial number",
  category: "Category",
  location: "Location",
  status: "Status",
  priority: "Priority",
  manufacturer: "Manufacturer",
  model: "Model",
  installDate: "Install date",
  warrantyExpiresAt: "Warranty expires",
  assetId: "Asset",
  taskId: "Task",
  meterId: "Meter",
  userId: "User",
  assignedTo: "Assignee",
  reason: "Reason",
  cancellationReason: "Cancellation reason",
  note: "Note",
  startedAt: "Started",
  endedAt: "Ended",
  dueDate: "Due date",
  workedOn: "Date worked",
  minutes: "Minutes",
  hourlyRate: "Hourly rate",
  triggerType: "Trigger",
  intervalDays: "Repeats every (days)",
  intervalReading: "Repeats every (reading)",
  firstDueReading: "First due reading",
  nextDueAt: "Next due",
  isActive: "Active",
  userName: "Name",
  email: "Email",
  roles: "Roles",
  password: "Password",
  quantity: "Quantity",
  minStockLevel: "Minimum stock",
  reorderPoint: "Reorder point",
  reorderQuantity: "Reorder quantity",
  // Older stock-item entries recorded the typed name; newer ones record the supplier record.
  supplier: "Supplier",
  supplierId: "Supplier",
  unitCost: "Unit cost",
  contactName: "Contact name",
  phone: "Phone",
  notes: "Notes",
};

export const FIELD_KINDS: Record<string, FieldKind> = {
  category: "enum",
  status: "enum",
  priority: "enum",
  reason: "enum",
  triggerType: "enum",
  roles: "enum",
  userName: "userName",
  installDate: "calendarDate",
  warrantyExpiresAt: "calendarDate",
  dueDate: "calendarDate",
  workedOn: "calendarDate",
  startedAt: "datetime",
  endedAt: "datetime",
  nextDueAt: "calendarDate",
  hourlyRate: "money",
  unitCost: "money",
  minutes: "number",
  intervalDays: "number",
  intervalReading: "number",
  firstDueReading: "number",
  quantity: "number",
  minStockLevel: "number",
  reorderPoint: "number",
  reorderQuantity: "number",
  isActive: "boolean",
  assignedTo: "user",
  userId: "user",
  assetId: "asset",
  taskId: "task",
  meterId: "meter",
  supplierId: "supplier",
  password: "secret",
};

export const ACTION_BADGE_CLASS: Record<ChangeLogAction, string> = {
  CREATE: "bg-green-soft text-green",
  UPDATE: "bg-accent-soft text-accent",
  DELETE: "bg-red-soft text-red",
};

/** One shared column layout, so the header labels line up with every change row. */
export const CHANGE_GRID_CLASS =
  "sm:grid sm:grid-cols-[11rem_minmax(0,22rem)_minmax(0,22rem)_5rem] sm:gap-4";

export const FIELD_CHANGE_LABELS: Record<FieldChangeFlag, string> = {
  ADDED: "Added",
  CLEARED: "Cleared",
};

export const FIELD_CHANGE_CLASS: Record<FieldChangeFlag, string> = {
  ADDED: "text-green",
  CLEARED: "text-red",
};

export const SKELETON_KEYS = ["s1", "s2", "s3", "s4", "s5", "s6", "s7", "s8"] as const;
