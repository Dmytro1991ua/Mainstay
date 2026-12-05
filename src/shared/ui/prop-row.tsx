import type * as React from "react";

type PropRowProps = { label: string; children: React.ReactNode };

export const PropRow = ({ label, children }: PropRowProps) => (
  <div className="flex flex-col gap-1 border-t border-border px-4 py-4 first:border-t-0 sm:flex-row sm:items-start sm:gap-6 sm:px-6">
    <span className="shrink-0 pt-0.5 text-[13px] font-medium text-text-2 sm:w-32">{label}</span>
    <div className="min-w-0 flex-1 text-sm wrap-anywhere text-text">{children}</div>
  </div>
);
