import { type FieldError as RHFFieldError, type UseFormRegisterReturn } from "react-hook-form";

import { cn } from "@/shared/lib/utils";
import { Input } from "@/shared/ui/input";
import { Label } from "@/shared/ui/label";

import type * as React from "react";

type FormFieldProps = {
  label: string;
  id?: string;
  error?: RHFFieldError | string;
  hint?: React.ReactNode;
  /** Render any custom control (Select, Checkbox, etc.) instead of the default Input */
  children?: React.ReactNode;
  // Input-specific — ignored when children is provided
  type?: string;
  /** Soft-keyboard hint. Prefer `type="text"` + `inputMode="decimal"` over `type="number"` for money, so a value the browser can't parse isn't silently reported as "". */
  inputMode?: React.InputHTMLAttributes<HTMLInputElement>["inputMode"];
  placeholder?: string;
  inputClassName?: string;
  autoComplete?: string;
  disabled?: boolean;
  // Controlled mode
  value?: string;
  onChange?: (value: string) => void;
  // RHF mode
  registration?: UseFormRegisterReturn;
};

export const FormField = ({
  label,
  id,
  error,
  hint,
  children,
  type,
  inputMode,
  placeholder,
  inputClassName,
  autoComplete,
  disabled,
  value,
  onChange,
  registration,
}: FormFieldProps) => {
  const errorMessage = typeof error === "string" ? error : error?.message;

  const inputProps = registration
    ? { ...registration }
    : {
        value,
        onChange: (e: React.ChangeEvent<HTMLInputElement>) => onChange?.(e.target.value),
      };

  return (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor={id} className={cn(errorMessage && "text-red")}>
        {label}
      </Label>
      {children ?? (
        <Input
          id={id}
          type={type}
          inputMode={inputMode}
          placeholder={placeholder}
          className={inputClassName}
          autoComplete={autoComplete}
          aria-invalid={!!error}
          disabled={disabled}
          {...inputProps}
        />
      )}
      {/* Space for one line is always reserved, so errors don't shift the form; longer text grows. */}
      <p
        className={cn(
          "-mt-1.5 min-h-5 pt-1.5 text-xs leading-3.5",
          errorMessage ? "text-red" : "text-text-3",
        )}
      >
        {errorMessage || hint}
      </p>
    </div>
  );
};
