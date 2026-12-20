import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { beforeAll, describe, expect, it, vi } from "vitest";

import { server } from "@/test/msw/server";

import { useInventoryForm } from "../hooks/use-inventory-form";

import { InventoryFormSheet } from "./InventoryFormSheet";

import type { InventoryItem } from "../api/inventory.api";

const ACME_ID = "11111111-1111-4111-8111-111111111111";
const BOLT_ID = "22222222-2222-4222-8222-222222222222";

const item: InventoryItem = {
  id: "item-1",
  name: "HEPA filter",
  serialNumber: "AF-1",
  category: "HVAC",
  quantity: 4,
  minStockLevel: 2,
  reorderPoint: null,
  reorderQuantity: null,
  supplier: "Acme Supplies",
  supplierId: ACME_ID,
  unitCost: null,
  createdAt: "2026-12-01T00:00:00.000Z",
  updatedAt: "2026-12-01T00:00:00.000Z",
};

const supplier = (id: string, name: string) => ({
  id,
  name,
  contactName: null,
  phone: null,
  email: null,
  notes: null,
  isActive: true,
  itemCount: 0,
  createdAt: "2026-12-01T00:00:00.000Z",
  updatedAt: "2026-12-01T00:00:00.000Z",
});

const Host = ({ editedItem }: { editedItem: InventoryItem }) => {
  const { sheetMode, form, openEdit, closeSheet, handleSave, isSaving } = useInventoryForm();

  return (
    <>
      <button type="button" onClick={() => openEdit(editedItem)}>
        Open edit
      </button>
      <InventoryFormSheet
        sheetMode={sheetMode}
        form={form}
        onSave={handleSave}
        onClose={closeSheet}
        isSaving={isSaving}
      />
    </>
  );
};

/** Opens the edit sheet and returns the body of the update it sends on save. */
const editAndSave = async (
  editedItem: InventoryItem,
  changeSupplier?: (user: ReturnType<typeof userEvent.setup>) => Promise<void>,
) => {
  const onSuppliersRequest = vi.fn((_: URL) => undefined);
  const onUpdate = vi.fn((_: unknown) => undefined);
  server.use(
    http.get("*/inventory/categories", () => HttpResponse.json({ success: true, data: ["HVAC"] })),
    http.get("*/suppliers", ({ request }) => {
      onSuppliersRequest(new URL(request.url));

      return HttpResponse.json({
        success: true,
        data: [supplier(ACME_ID, "Acme Supplies"), supplier(BOLT_ID, "Bolt & Nut Co")],
        meta: { page: 1, pages: 1, total: 2, limit: 20 },
      });
    }),
    http.patch("*/inventory/item-1", async ({ request }) => {
      onUpdate(await request.json());

      return HttpResponse.json({ success: true, data: editedItem });
    }),
  );
  const user = userEvent.setup();

  render(
    <QueryClientProvider
      client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}
    >
      <Host editedItem={editedItem} />
    </QueryClientProvider>,
  );

  await user.click(screen.getByRole("button", { name: "Open edit" }));
  await waitFor(() => expect(onSuppliersRequest).toHaveBeenCalled());
  await changeSupplier?.(user);
  await user.click(screen.getByRole("button", { name: "Save changes" }));
  await waitFor(() => expect(onUpdate).toHaveBeenCalled());

  return { body: onUpdate.mock.calls[0][0], suppliersUrl: onSuppliersRequest.mock.calls[0][0] };
};

beforeAll(() => {
  // Radix popovers use these, and jsdom does not provide them.
  Element.prototype.hasPointerCapture = () => false;
  Element.prototype.releasePointerCapture = () => undefined;
  Element.prototype.scrollIntoView = () => undefined;
});

describe("inventory form supplier", () => {
  it("never sends the removed typed supplier, and leaves an unchanged supplier out", async () => {
    const { body } = await editAndSave(item);

    expect(body).not.toHaveProperty("supplier");
    expect(body).not.toHaveProperty("supplierId");
  });

  it("offers only active suppliers, by name", async () => {
    const { suppliersUrl } = await editAndSave(item);

    expect(suppliersUrl.searchParams.get("isActive")).toBe("true");
    expect(suppliersUrl.searchParams.get("sortBy")).toBe("name");
  });

  it("sends the id of a newly picked supplier", async () => {
    const { body } = await editAndSave(item, async (user) => {
      await user.click(screen.getByRole("button", { name: /Acme Supplies/ }));
      await user.click(await screen.findByRole("button", { name: "Bolt & Nut Co" }));
    });

    expect(body).toMatchObject({ supplierId: BOLT_ID });
  });

  it("sends null when the supplier is cleared", async () => {
    const { body } = await editAndSave(item, async (user) => {
      await user.click(screen.getByRole("button", { name: "Clear selection" }));
    });

    expect(body).toMatchObject({ supplierId: null });
  });
});
