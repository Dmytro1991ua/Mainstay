import { cn } from "@/shared/lib/utils";
import { Skeleton } from "@/shared/ui/skeleton";

import { CARD_BODY_CLASS, CARD_ROW_CLASS } from "./card-layout";

type DataTableSkeletonProps = {
  colCount: number;
  rowCount?: number;
};

export const DataTableSkeleton = ({ colCount, rowCount = 20 }: DataTableSkeletonProps) => (
  <tbody className={CARD_BODY_CLASS}>
    {Array.from({ length: rowCount }, (_, i) => `skeleton-row-${i}`).map((rowKey) => (
      <tr key={rowKey} className={cn("border-b border-border", CARD_ROW_CLASS)}>
        {Array.from({ length: colCount }, (_, j) => `${rowKey}-cell-${j}`).map((cellKey) => (
          <td key={cellKey} className="px-3 py-3 max-sm:block max-sm:p-0">
            <Skeleton className="h-4 w-full rounded" />
          </td>
        ))}
      </tr>
    ))}
  </tbody>
);
