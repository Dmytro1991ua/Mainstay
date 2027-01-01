import { fireEvent, render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";

import { RestockDialog } from "./RestockDialog";

import type { InventoryItem } from "../api/inventory.api";

it("sends one restock when the button is clicked twice in a row", () => {
  const onConfirm = vi.fn(() => new Promise<void>(() => {}));
  render(
    <RestockDialog
      target={{ id: "i1", name: "Filter", quantity: 4 } as InventoryItem}
      quantityToAdd="25"
      onQuantityChange={vi.fn()}
      onConfirm={onConfirm}
      onClose={vi.fn()}
      // The request has not reported itself as running yet when the second click lands.
      isRestocking={false}
    />,
  );
  const button = screen.getByRole("button", { name: "Restock" });

  fireEvent.click(button);
  fireEvent.click(button);

  expect(onConfirm).toHaveBeenCalledOnce();
});
