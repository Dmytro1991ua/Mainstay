import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { TaskCompleteSheet } from "./TaskCompleteSheet";

import type { Task } from "../api/tasks.api";

const fetchInventory = vi.fn();

vi.mock("@/features/inventory/api/inventory.api", () => ({
  fetchInventory: (...args: unknown[]) => fetchInventory(...args),
}));

const TASK = { id: "t1", title: "Fix pump", category: null, afterPhotoUrl: null } as Task;

const buildItem = (name: string, quantity: number) => ({
  id: name,
  name,
  quantity,
  minStockLevel: 5,
});

// Everything on the second page is out of stock, so it adds no option to the list.
const PAGES = [[buildItem("Belt", 9)], [buildItem("Fuse", 0)], [buildItem("Valve", 3)]];

beforeEach(() => {
  fetchInventory.mockImplementation(({ page, limit }: { page: number; limit: number }) =>
    Promise.resolve({
      data: PAGES[page - 1],
      meta: { page, pages: PAGES.length, total: PAGES.length, limit },
    }),
  );
});

describe("TaskCompleteSheet parts", () => {
  it("finds and adds a part from a later page, past a page with nothing in stock", async () => {
    render(
      <QueryClientProvider client={new QueryClient()}>
        <TaskCompleteSheet task={TASK} onClose={vi.fn()} />
      </QueryClientProvider>,
    );
    fireEvent.click(screen.getByRole("button", { name: /select a part/i }));
    await screen.findByRole("button", { name: "Belt" });

    fireEvent.change(screen.getByPlaceholderText("Search..."), { target: { value: "valve" } });
    fireEvent.click(await screen.findByRole("button", { name: /valve\s*low stock/i }));
    fireEvent.change(screen.getByLabelText("Quantity"), { target: { value: "2" } });
    fireEvent.click(screen.getByRole("button", { name: "Add" }));

    expect(screen.getByRole("listitem")).toHaveTextContent("Valve");
    expect(screen.getByRole("listitem")).toHaveTextContent("× 2");
  });
});
