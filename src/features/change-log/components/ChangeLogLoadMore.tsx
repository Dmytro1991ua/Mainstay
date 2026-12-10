import { Button } from "@/shared/ui/button";

type ChangeLogLoadMoreProps = {
  hasFailed: boolean;
  isLoading: boolean;
  onLoadMore: () => void;
};

/**
 * Scrolling loads the next page by itself, but not on a window tall enough to keep the end of
 * the list in view, and not after a failed page. This button covers both.
 */
export const ChangeLogLoadMore = ({ hasFailed, isLoading, onLoadMore }: ChangeLogLoadMoreProps) => (
  <div className="flex flex-wrap items-center justify-center gap-3 border-t border-border px-4 py-3">
    {hasFailed ? (
      <p role="alert" className="text-[12px] text-red">
        {"Couldn't load more changes."}
      </p>
    ) : null}
    {/* Not `disabled`: a disabled button loses keyboard focus, which falls to the top of the page. */}
    <Button
      variant="outline"
      size="sm"
      aria-disabled={isLoading}
      className="aria-disabled:opacity-50"
      onClick={isLoading ? undefined : onLoadMore}
    >
      {hasFailed ? "Retry" : "Load more"}
    </Button>
  </div>
);
