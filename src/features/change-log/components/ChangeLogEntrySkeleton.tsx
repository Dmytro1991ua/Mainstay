import { Skeleton } from "@/shared/ui/skeleton";

export const ChangeLogEntrySkeleton = () => (
  <div className="space-y-2 border-b border-border px-4 py-3.5 last:border-0">
    <Skeleton className="h-4 w-48" />
    <Skeleton className="h-3 w-32" />
    <Skeleton className="h-3.5 w-3/4" />
  </div>
);
