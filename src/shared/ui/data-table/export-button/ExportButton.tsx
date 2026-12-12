import { Download } from "lucide-react";

import { Button } from "@/shared/ui/button";

import { useExportButton } from "./use-export-button";

import type { Table } from "@tanstack/react-table";

type ExportButtonProps<T> = {
  table: Table<T>;
  filename: string;
  disabled?: boolean;
};

export const ExportButton = <T,>({ table, filename, disabled }: ExportButtonProps<T>) => {
  const { exportRows } = useExportButton(table, filename);

  if (disabled) {
    return (
      <span className="cursor-not-allowed">
        <Button
          variant="outline"
          size="sm"
          className="gap-1.5 border-accent bg-accent/40 text-white"
          disabled
          aria-label="Export"
        >
          <Download className="size-3.5" />
          <span className="hidden sm:inline">Export</span>
        </Button>
      </span>
    );
  }

  return (
    <Button
      variant="outline"
      size="sm"
      className="gap-1.5 border-accent bg-accent text-white hover:bg-accent/90 hover:text-white"
      aria-label="Export"
      onClick={exportRows}
    >
      <Download className="size-3.5" />
      <span className="hidden sm:inline">Export</span>
    </Button>
  );
};
