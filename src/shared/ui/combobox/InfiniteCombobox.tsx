import { Check, ChevronsUpDown, X } from "lucide-react";
import { Popover as PopoverPrimitive } from "radix-ui";
import InfiniteScroll from "react-infinite-scroll-component";

import { cn } from "@/shared/lib/utils";
import { Button } from "@/shared/ui/button";
import { InlineLoader } from "@/shared/ui/inline-loader";

import { useCombobox } from "./use-combobox";
import { useHasFailedPage } from "./use-has-failed-page";

import type * as React from "react";

export type ComboboxOption = {
  value: string;
  label: string;
  meta?: Record<string, unknown>;
};

type InfiniteComboboxProps = {
  options: ComboboxOption[];
  value?: string;
  onValueChange?: (value: string) => void;
  /**
   * The currently-selected option, supplied by the caller. Ensures the trigger and
   * list show the selection even when it hasn't been loaded into `options` yet
   * (e.g. editing a record whose value sorts past the first page).
   */
  selectedOption?: ComboboxOption;
  /** Rows loaded so far. Only needed when some of them are left out of `options`. */
  loadedCount?: number;
  fetchNextPage?: () => void;
  hasNextPage?: boolean;
  isFetchingNextPage?: boolean;
  /** The first page is loading. */
  isLoading: boolean;
  /** The first page failed to load, so there is nothing to show yet. */
  isLoadingError: boolean;
  /** Required, so no picker can leave a failed page looking like "no results". */
  isFetchNextPageError: boolean;
  placeholder?: string;
  searchPlaceholder?: string;
  disabled?: boolean;
  error?: boolean;
  clearable?: boolean;
  renderOption?: (opt: ComboboxOption) => React.ReactNode;
};

export const InfiniteCombobox = ({
  options,
  value,
  onValueChange,
  selectedOption,
  loadedCount = options.length,
  fetchNextPage,
  hasNextPage,
  isFetchingNextPage,
  isLoading,
  isLoadingError,
  isFetchNextPageError,
  placeholder = "Select an option",
  searchPlaceholder = "Search...",
  disabled,
  error,
  clearable,
  renderOption,
}: InfiniteComboboxProps) => {
  const allOptions =
    selectedOption && !options.some((o) => o.value === selectedOption.value)
      ? [selectedOption, ...options]
      : options;

  const {
    open,
    search,
    setSearch,
    scrollContainerId,
    filtered,
    selected,
    handleOpenChange,
    handleSelect,
  } = useCombobox({
    options: allOptions,
    value,
    onValueChange,
    loadedCount,
    hasNextPage,
    fetchNextPage,
  });

  const loader = (
    <div className="flex justify-center py-1">
      <InlineLoader label={isLoading ? "Loading…" : "Loading more…"} />
    </div>
  );

  const hasFailedNextPage = useHasFailedPage({
    isFetchNextPageError,
    isFetchingNextPage: isFetchingNextPage ?? false,
    hasNextPage: hasNextPage ?? false,
    loadedCount,
  });

  const hasFailedPage = isLoadingError || hasFailedNextPage;
  const isFetchingPage = isLoading || (isFetchingNextPage ?? false);

  const isClearShown = clearable && selected !== undefined;

  const renderOptionItem = (opt: ComboboxOption) => (
    <button
      key={opt.value}
      type="button"
      onClick={() => handleSelect(opt.value)}
      className={cn(
        "relative flex w-full cursor-default select-none items-center rounded-lg py-2 pl-8 pr-2 text-sm text-text-2 outline-none transition-colors",
        "hover:bg-panel-2 hover:text-text",
        value === opt.value && "text-text",
      )}
    >
      <span className="absolute left-2 flex size-4 items-center justify-center">
        {value === opt.value && <Check className="size-3.5 text-accent" />}
      </span>
      {renderOption ? renderOption(opt) : opt.label}
    </button>
  );

  return (
    <PopoverPrimitive.Root open={open} onOpenChange={handleOpenChange}>
      <div className="relative">
        <PopoverPrimitive.Trigger asChild>
          <button
            type="button"
            disabled={disabled}
            aria-expanded={open}
            className={cn(
              "flex h-10 w-full items-center justify-between gap-2 rounded-lg border border-border bg-panel px-3 py-2 text-sm shadow-sm transition-colors",
              "focus:outline-none focus:ring-2 focus:ring-accent/50 focus:border-accent",
              "disabled:cursor-not-allowed disabled:opacity-50",
              selected ? "text-text" : "text-text-3",
              error && "border-red focus:ring-red/30",
            )}
          >
            <span className="truncate">{selected?.label ?? placeholder}</span>
            <ChevronsUpDown
              // The margin leaves room for the clear button, which lies over the trigger.
              className={cn("size-4 shrink-0 text-text-3", isClearShown && "ml-5.5")}
            />
          </button>
        </PopoverPrimitive.Trigger>
        {isClearShown ? (
          <button
            type="button"
            aria-label="Clear selection"
            disabled={disabled}
            onClick={() => onValueChange?.("")}
            className="absolute top-1/2 right-8 -translate-y-1/2 rounded p-0.5 text-text-3 hover:text-text disabled:pointer-events-none disabled:opacity-50"
          >
            <X className="size-3.5" />
          </button>
        ) : null}
      </div>
      <PopoverPrimitive.Portal>
        <PopoverPrimitive.Content
          align="start"
          sideOffset={4}
          collisionPadding={8}
          className={cn(
            "flex max-h-(--radix-popover-content-available-height) flex-col",
            "z-50 w-[var(--radix-popover-trigger-width)] overflow-hidden rounded-xl border border-border bg-panel text-text shadow-card-lg",
            "data-[state=open]:animate-in data-[state=closed]:animate-out",
            "data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0",
            "data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95",
            "data-[side=bottom]:slide-in-from-top-2 data-[side=top]:slide-in-from-bottom-2",
          )}
        >
          <div className="border-b border-border px-2 py-1.5">
            <input
              value={search}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearch(e.target.value)}
              placeholder={searchPlaceholder}
              className="w-full bg-transparent px-1 py-1 text-sm text-text outline-none placeholder:text-text-3"
              autoComplete="off"
            />
          </div>

          <div
            id={scrollContainerId}
            className="max-h-52 min-h-0 overflow-y-auto p-1.5"
            onWheel={(e) => e.stopPropagation()}
            onTouchMove={(e) => e.stopPropagation()}
          >
            {search ? (
              <>
                {filtered.length === 0 && !isFetchingPage && !hasFailedPage ? (
                  <p className="py-2 text-center text-sm text-text-3">No results</p>
                ) : null}
                {filtered.map((opt) => renderOptionItem(opt))}
                {isFetchingPage ? loader : null}
              </>
            ) : (
              <InfiniteScroll
                dataLength={loadedCount}
                next={fetchNextPage ?? (() => {})}
                hasMore={hasNextPage ?? false}
                loader={hasFailedPage ? null : loader}
                scrollableTarget={scrollContainerId}
                style={{ overflow: "visible" }}
              >
                {allOptions.length === 0 && !isFetchingPage && !hasFailedPage && (
                  <p className="py-2 text-center text-sm text-text-3">No results</p>
                )}
                {allOptions.map((opt) => renderOptionItem(opt))}
                {isLoading ? loader : null}
              </InfiniteScroll>
            )}
            {hasFailedPage ? (
              <div className="flex items-center justify-center gap-2 py-1 text-sm text-text-3">
                <span>{isLoadingError ? "Couldn't load the list." : "Couldn't load more."}</span>
                <Button type="button" variant="ghost" size="sm" onClick={() => fetchNextPage?.()}>
                  Retry
                </Button>
              </div>
            ) : null}
          </div>
        </PopoverPrimitive.Content>
      </PopoverPrimitive.Portal>
    </PopoverPrimitive.Root>
  );
};
