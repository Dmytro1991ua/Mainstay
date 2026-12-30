import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { InfiniteCombobox } from "./InfiniteCombobox";

const OPTIONS = [{ value: "1", label: "Pump" }];

// The next page has failed to load: what was loaded before is still there.
const openAfterFailedPage = () => {
  const fetchNextPage = vi.fn();
  render(
    <InfiniteCombobox
      options={OPTIONS}
      hasNextPage
      isFetchNextPageError
      fetchNextPage={fetchNextPage}
    />,
  );
  fireEvent.click(screen.getByRole("button", { name: /select an option/i }));

  return fetchNextPage;
};

describe("InfiniteCombobox after a failed page", () => {
  it("says so and offers to try again", () => {
    const fetchNextPage = openAfterFailedPage();

    fireEvent.click(screen.getByRole("button", { name: "Retry" }));

    expect(screen.getByText("Couldn't load more.")).toBeTruthy();
    expect(fetchNextPage).toHaveBeenCalledOnce();
  });

  // A background reload clears the error without fetching the page that failed.
  it("keeps offering Retry until that page has loaded", () => {
    const props = { options: OPTIONS, hasNextPage: true, fetchNextPage: vi.fn() };
    const { rerender } = render(<InfiniteCombobox {...props} isFetchNextPageError />);
    fireEvent.click(screen.getByRole("button", { name: /select an option/i }));

    rerender(<InfiniteCombobox {...props} isFetchNextPageError={false} />);
    expect(screen.getByRole("button", { name: "Retry" })).toBeTruthy();

    const loaded = [...OPTIONS, { value: "2", label: "Valve" }];
    rerender(<InfiniteCombobox {...props} options={loaded} isFetchNextPageError={false} />);
    expect(screen.queryByRole("button", { name: "Retry" })).toBeNull();
  });

  it("does not claim there are no results while a page is missing", () => {
    openAfterFailedPage();

    fireEvent.change(screen.getByPlaceholderText("Search..."), { target: { value: "zzz" } });

    expect(screen.queryByText("No results")).toBeNull();
    expect(screen.getByRole("button", { name: "Retry" })).toBeTruthy();
  });
});
