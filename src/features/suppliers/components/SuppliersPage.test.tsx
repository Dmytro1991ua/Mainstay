import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { useAuthStore } from "@/shared/stores/auth-store";
import { useTableStore } from "@/shared/stores/table-store";
import type { TableUrlState } from "@/shared/ui/data-table";
import { toast } from "@/shared/ui/toast";
import { server } from "@/test/msw/server";

import { SuppliersPage } from "./SuppliersPage";

import type { Supplier } from "../api/suppliers.api";

vi.mock("@/shared/ui/toast", () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

const ACME_ID = "11111111-1111-4111-8111-111111111111";

const acme: Supplier = {
  id: ACME_ID,
  name: "Acme Supplies",
  contactName: "Dana Whitfield",
  phone: "+1 555 0100",
  email: "orders@acme.example.com",
  notes: null,
  isActive: true,
  itemCount: 3,
  createdAt: "2026-12-01T00:00:00.000Z",
  updatedAt: "2026-12-01T00:00:00.000Z",
};

const listOf = (suppliers: Supplier[]) =>
  HttpResponse.json({
    success: true,
    data: suppliers,
    meta: { page: 1, pages: 1, total: suppliers.length, limit: 25 },
  });

const conflict = (message: string) =>
  HttpResponse.json({ success: false, error: { code: "CONFLICT", message } }, { status: 409 });

const Host = () => {
  const [tableState, setTableState] = useState<TableUrlState>({});

  return (
    <SuppliersPage tableState={tableState} onSetTableState={(updater) => setTableState(updater)} />
  );
};

const renderPageAs = (role: "ADMIN" | "MANAGER" | "TECHNICIAN") => {
  useAuthStore
    .getState()
    .setSession("token", { id: "me", roles: [role] } as Parameters<
      ReturnType<typeof useAuthStore.getState>["setSession"]
    >[1]);

  render(
    <QueryClientProvider
      client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}
    >
      <Host />
    </QueryClientProvider>,
  );

  return userEvent.setup();
};

afterEach(() => useTableStore.setState({ columnVisibility: {} }));

describe("suppliers page", () => {
  it("shows technicians the suppliers without any way to change them", async () => {
    server.use(http.get("*/suppliers", () => listOf([acme])));

    renderPageAs("TECHNICIAN");

    expect(await screen.findByText("Acme Supplies")).toBeInTheDocument();
    expect(screen.getByText(/Read-only/)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Add supplier" })).not.toBeInTheDocument();
    expect(screen.queryByTitle(/Edit Acme Supplies/)).not.toBeInTheDocument();
  });

  it("lets a manager change suppliers but not delete them", async () => {
    server.use(http.get("*/suppliers", () => listOf([acme])));

    renderPageAs("MANAGER");

    await screen.findByText("Acme Supplies");
    expect(screen.getByRole("button", { name: "Add supplier" })).toBeInTheDocument();
    expect(screen.getByTitle("Edit Acme Supplies")).toBeInTheDocument();
    expect(screen.getByTitle("Deactivate Acme Supplies")).toBeInTheDocument();
    expect(screen.queryByTitle("Delete Acme Supplies")).not.toBeInTheDocument();
  });

  it("adds a supplier, leaving empty fields out", async () => {
    const onCreate = vi.fn((_: unknown) => undefined);
    server.use(
      http.get("*/suppliers", () => listOf([])),
      http.post("*/suppliers", async ({ request }) => {
        onCreate(await request.json());

        return HttpResponse.json({ success: true, data: acme }, { status: 201 });
      }),
    );
    const user = renderPageAs("MANAGER");

    await user.click(await screen.findByRole("button", { name: "Add supplier" }));
    await user.type(screen.getByLabelText("Name"), "  Acme Supplies ");
    await user.type(screen.getByLabelText("Phone"), "+1 555 0100");
    await user.click(
      within(screen.getByRole("dialog")).getByRole("button", { name: "Add supplier" }),
    );

    await waitFor(() => expect(onCreate).toHaveBeenCalled());
    expect(onCreate.mock.calls[0][0]).toEqual({ name: "Acme Supplies", phone: "+1 555 0100" });
  });

  it("shows a taken name on the name field and keeps the form open", async () => {
    server.use(
      http.get("*/suppliers", () => listOf([acme])),
      http.post("*/suppliers", () => conflict("A supplier with this name already exists")),
    );
    const user = renderPageAs("MANAGER");

    await user.click(await screen.findByRole("button", { name: "Add supplier" }));
    await user.type(screen.getByLabelText("Name"), "acme supplies");
    await user.click(
      within(screen.getByRole("dialog")).getByRole("button", { name: "Add supplier" }),
    );

    expect(await screen.findByText("A supplier with this name already exists")).toBeVisible();
    expect(screen.getByRole("dialog")).toBeInTheDocument();
  });

  it("deactivates a supplier", async () => {
    const onUpdate = vi.fn((_: unknown) => undefined);
    server.use(
      http.get("*/suppliers", () => listOf([acme])),
      http.patch(`*/suppliers/${ACME_ID}`, async ({ request }) => {
        onUpdate(await request.json());

        return HttpResponse.json({ success: true, data: { ...acme, isActive: false } });
      }),
    );
    const user = renderPageAs("MANAGER");

    await user.click(await screen.findByTitle("Deactivate Acme Supplies"));

    await waitFor(() => expect(onUpdate).toHaveBeenCalledWith({ isActive: false }));
    expect(toast.success).toHaveBeenCalledWith("Supplier deactivated", expect.anything());
  });

  it("keeps the status button disabled until the list shows the new status", async () => {
    let finishUpdate = () => {};
    let finishReload = () => {};
    let listRequests = 0;
    server.use(
      http.get("*/suppliers", async () => {
        listRequests += 1;
        if (listRequests === 1) return listOf([acme]);

        await new Promise<void>((resolve) => {
          finishReload = resolve;
        });

        return listOf([{ ...acme, isActive: false }]);
      }),
      http.patch(`*/suppliers/${ACME_ID}`, async () => {
        await new Promise<void>((resolve) => {
          finishUpdate = resolve;
        });

        return HttpResponse.json({ success: true, data: { ...acme, isActive: false } });
      }),
    );
    const user = renderPageAs("MANAGER");
    const getDeactivateButton = () => screen.getByTitle("Deactivate Acme Supplies");

    await user.click(await screen.findByTitle("Deactivate Acme Supplies"));

    await waitFor(() => expect(getDeactivateButton()).toBeDisabled());
    expect(screen.getByTitle("Edit Acme Supplies")).toBeEnabled();

    finishUpdate();
    await waitFor(() => expect(listRequests).toBe(2));
    expect(getDeactivateButton()).toBeDisabled();

    finishReload();
    await waitFor(() => expect(screen.getByTitle("Reactivate Acme Supplies")).toBeEnabled());
  });

  it("explains why a supplier in use can't be deleted", async () => {
    const inUse =
      "Cannot delete: stock items still use this supplier. Move them to another supplier or deactivate this one instead.";
    server.use(
      http.get("*/suppliers", () => listOf([acme])),
      http.delete(`*/suppliers/${ACME_ID}`, () => conflict(inUse)),
    );
    const user = renderPageAs("ADMIN");

    await user.click(await screen.findByTitle("Delete Acme Supplies"));
    await user.click(
      within(await screen.findByRole("dialog")).getByRole("button", { name: "Delete" }),
    );

    await waitFor(() =>
      expect(toast.error).toHaveBeenCalledWith("Failed to delete supplier", {
        description: inUse,
      }),
    );
  });
});
