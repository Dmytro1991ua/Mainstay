import { CSV_FILE_TYPE, DOWNLOAD_URL_LIFETIME_MS } from "./constants";
import { buildCSVFileContent, buildExportFilename, getDataToExport } from "./utils";

import type { Table } from "@tanstack/react-table";

const downloadFile = (content: string, filename: string, type: string) => {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  // Freeing the URL straight after click() can cancel the download in some browsers.
  setTimeout(() => URL.revokeObjectURL(url), DOWNLOAD_URL_LIFETIME_MS);
};

export const useExportButton = <T>(table: Table<T>, filename: string) => {
  const exportRows = () => {
    const rows = getDataToExport(table.getVisibleLeafColumns(), table.getCoreRowModel());
    downloadFile(
      buildCSVFileContent(rows),
      `${buildExportFilename(filename, new Date())}.csv`,
      CSV_FILE_TYPE,
    );
  };

  return { exportRows };
};
