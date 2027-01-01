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
      isLoading={false}
      isLoadingError={false}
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
    const props = {
      options: OPTIONS,
      hasNextPage: true,
      fetchNextPage: vi.fn(),
      isLoading: false,
      isLoadingError: false,
    };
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

describe("InfiniteCombobox clear button", () => {
  const renderSelected = (disabled = false) => {
    const onValueChange = vi.fn();
    render(
      <InfiniteCombobox
        options={OPTIONS}
        value="1"
        onValueChange={onValueChange}
        isLoading={false}
        isLoadingError={false}
        isFetchNextPageError={false}
        clearable
        disabled={disabled}
      />,
    );

    return { onValueChange, clearButton: screen.getByRole("button", { name: "Clear selection" }) };
  };

  it("sits outside the trigger and clears without opening the list", () => {
    const { onValueChange, clearButton } = renderSelected();

    fireEvent.click(clearButton);

    expect(clearButton.parentElement?.closest("button")).toBeNull();
    expect(onValueChange).toHaveBeenCalledExactlyOnceWith("");
    expect(screen.queryByPlaceholderText("Search...")).toBeNull();
  });

  it("does nothing while the picker is disabled", () => {
    const { onValueChange, clearButton } = renderSelected(true);

    fireEvent.click(clearButton);

    expect(onValueChange).not.toHaveBeenCalled();
  });
});

describe("InfiniteCombobox before the first page has loaded", () => {
  const openEmpty = (state: { isLoading: boolean; isLoadingError: boolean }) => {
    const fetchNextPage = vi.fn();
    render(
      <InfiniteCombobox
        options={[]}
        isFetchNextPageError={false}
        fetchNextPage={fetchNextPage}
        {...state}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: /select an option/i }));

    return fetchNextPage;
  };

  it("offers Retry when it failed, also while searching", () => {
    const fetchNextPage = openEmpty({ isLoading: false, isLoadingError: true });

    fireEvent.click(screen.getByRole("button", { name: "Retry" }));
    fireEvent.change(screen.getByPlaceholderText("Search..."), { target: { value: "zzz" } });

    expect(fetchNextPage).toHaveBeenCalledOnce();
    expect(screen.getByText("Couldn't load the list.")).toBeTruthy();
    expect(screen.queryByText("No results")).toBeNull();
  });

  it("says it is loading instead of claiming there are no results", () => {
    openEmpty({ isLoading: true, isLoadingError: false });

    expect(screen.getByText("Loading…")).toBeTruthy();
    expect(screen.queryByText("No results")).toBeNull();
  });
});
