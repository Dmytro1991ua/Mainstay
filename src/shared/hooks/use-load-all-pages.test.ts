import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { useLoadAllPages } from "./use-load-all-pages";

const renderLoader = (initial: {
  isActive: boolean;
  loadedCount: number;
  hasNextPage: boolean;
}) => {
  const fetchNextPage = vi.fn();
  const { rerender } = renderHook((props) => useLoadAllPages({ ...props, fetchNextPage }), {
    initialProps: initial,
  });

  return { fetchNextPage, rerender };
};

describe("useLoadAllPages", () => {
  it("asks for page after page while a search is active, and stops at the last one", () => {
    const { fetchNextPage, rerender } = renderLoader({
      isActive: true,
      loadedCount: 100,
      hasNextPage: true,
    });
    expect(fetchNextPage).toHaveBeenCalledTimes(1);

    rerender({ isActive: true, loadedCount: 200, hasNextPage: true });
    expect(fetchNextPage).toHaveBeenCalledTimes(2);

    rerender({ isActive: true, loadedCount: 250, hasNextPage: false });
    expect(fetchNextPage).toHaveBeenCalledTimes(2);
  });

  it("loads nothing extra without a search", () => {
    const { fetchNextPage } = renderLoader({
      isActive: false,
      loadedCount: 100,
      hasNextPage: true,
    });

    expect(fetchNextPage).not.toHaveBeenCalled();
  });

  it("does not repeat a request that added nothing, until a new search", () => {
    const failed = { isActive: true, loadedCount: 100, hasNextPage: true };
    const { fetchNextPage, rerender } = renderLoader(failed);

    rerender({ ...failed });
    expect(fetchNextPage).toHaveBeenCalledTimes(1);

    rerender({ ...failed, isActive: false });
    rerender({ ...failed });
    expect(fetchNextPage).toHaveBeenCalledTimes(2);
  });
});
