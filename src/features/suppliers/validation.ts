import { z } from "zod";

import {
  SUPPLIER_CONTACT_NAME_MAX_LENGTH,
  SUPPLIER_EMAIL_MAX_LENGTH,
  SUPPLIER_NAME_MAX_LENGTH,
  SUPPLIER_NOTES_MAX_LENGTH,
  SUPPLIER_PHONE_MAX_LENGTH,
} from "./config";

const tooLong = (max: number) => `Must be ${max} characters or fewer`;

// "" means the field is empty.
const optionalText = (max: number) => z.string().trim().max(max, tooLong(max));

export const supplierFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Name is required")
    .max(SUPPLIER_NAME_MAX_LENGTH, tooLong(SUPPLIER_NAME_MAX_LENGTH)),
  contactName: optionalText(SUPPLIER_CONTACT_NAME_MAX_LENGTH),
  phone: optionalText(SUPPLIER_PHONE_MAX_LENGTH),
  email: z
    .string()
    .trim()
    .max(SUPPLIER_EMAIL_MAX_LENGTH, tooLong(SUPPLIER_EMAIL_MAX_LENGTH))
    .refine((value) => value === "" || z.email().safeParse(value).success, "Invalid email address"),
  notes: optionalText(SUPPLIER_NOTES_MAX_LENGTH),
});

export type SupplierFormValues = z.infer<typeof supplierFormSchema>;

export const FORM_DEFAULTS: SupplierFormValues = {
  name: "",
  contactName: "",
  phone: "",
  email: "",
  notes: "",
};
