import { z } from "zod";

import { isValidMoneyInput, MONEY_INPUT_ERROR } from "@/shared/utils";

export const FORM_DEFAULTS: InventoryFormValues = {
  name: "",
  serialNumber: "",
  category: "",
  quantity: "0",
  minStockLevel: "0",
  reorderPoint: "",
  reorderQuantity: "",
  supplierId: "",
  unitCost: "",
};

const isWholeNonNegative = (v: string) =>
  Number.isFinite(Number(v)) && Number.isInteger(Number(v)) && Number(v) >= 0;

const numericField = z
  .string()
  .min(1, "This field is required")
  .refine(isWholeNonNegative, "Must be a whole number (0 or more)");

// Optional numeric — "" means "not set".
const optionalNumericField = z
  .string()
  .refine((v) => v === "" || isWholeNonNegative(v), "Must be a whole number (0 or more)");

// Optional money — "" means "unpriced"; otherwise a non-negative amount with up to 2 decimals.
const optionalMoneyField = z
  .string()
  .refine((v) => v === "" || isValidMoneyInput(v), MONEY_INPUT_ERROR);

export const inventoryFormSchema = z.object({
  name: z.string().min(1, "Name is required"),
  serialNumber: z.string().min(1, "Serial number is required"),
  category: z.string().min(1, "Category is required"),
  quantity: numericField,
  minStockLevel: numericField,
  reorderPoint: optionalNumericField,
  reorderQuantity: optionalNumericField,
  // "" means no supplier.
  supplierId: z.string(),
  unitCost: optionalMoneyField,
});

export type InventoryFormValues = z.infer<typeof inventoryFormSchema>;
