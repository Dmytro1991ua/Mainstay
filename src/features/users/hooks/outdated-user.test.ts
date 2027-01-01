import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook, waitFor } from "@testing-library/react";
import { AxiosError } from "axios";
import { createElement, type ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { useAuthStore, type User } from "@/shared/stores/auth-store";

import { useCancelInvite } from "./use-cancel-invite";
import { useDeleteUser } from "./use-delete-user";
import { useInlineRole } from "./use-inline-role";
import { useInviteUser } from "./use-invite-user";
import { useUserDetail } from "./use-user-detail";
import { useUserStatus } from "./use-user-status";

import type { UserTableRow } from "./use-users";

const refuse = vi.fn();

vi.mock("../api/users-api", () => ({
  deleteUser: () => refuse(),
  cancelInvite: () => refuse(),
  updateUserStatus: () => refuse(),
  updateUserRoles: () => refuse(),
  sendInvite: () => refuse(),
  getUser: () => Promise.resolve({ id: "u1", userName: "zoe", status: "ACTIVE" }),
}));
vi.mock("@tanstack/react-router", () => ({ useNavigate: () => vi.fn() }));

const ROW: UserTableRow = {
  id: "u1",
  email: "zoe@example.com",
  role: "TECHNICIAN",
  source: "user",
  userName: "zoe",
  displayStatus: "ACTIVE",
  availability: null,
};

const failWith = (status: number) =>
  refuse.mockRejectedValue(
    new AxiosError("failed", "ERR", undefined, undefined, { status } as never),
  );

// Each hook under the same names: open its dialog, confirm it, and read what the dialog shows.
const useDeleteDialog = () => {
  const { openDelete, confirmDelete, deleteTarget } = useDeleteUser();

  return { open: openDelete, confirm: confirmDelete, target: deleteTarget };
};

const useDeactivateDialog = () => {
  const { openDeactivate, confirmDeactivate, deactivateTarget } = useUserStatus();

  return { open: openDeactivate, confirm: confirmDeactivate, target: deactivateTarget };
};

const useCancelInviteDialog = () => {
  const { openCancel, confirmCancel, cancelTarget } = useCancelInvite();

  return { open: openCancel, confirm: confirmCancel, target: cancelTarget };
};

const DIALOGS = [
  { name: "delete user", useDialog: useDeleteDialog },
  { name: "deactivate user", useDialog: useDeactivateDialog },
  { name: "cancel invite", useDialog: useCancelInviteDialog },
];

const renderWithClient = <TResult>(useHook: () => TResult) => {
  const queryClient = new QueryClient();
  const invalidate = vi.spyOn(queryClient, "invalidateQueries");
  const wrapper = ({ children }: { children: ReactNode }) =>
    createElement(QueryClientProvider, { client: queryClient }, children);

  return { ...renderHook(useHook, { wrapper }), invalidate };
};

const confirmRefused = async (useDialog: typeof useDeleteDialog) => {
  const { result, invalidate } = renderWithClient(useDialog);

  act(() => result.current.open(ROW));
  await act(() => result.current.confirm());

  return { target: result.current.target, reloads: invalidate.mock.calls.length };
};

beforeEach(() => vi.clearAllMocks());

describe.each(DIALOGS)("$name, refused by the server", ({ useDialog }) => {
  it.each([404, 409])("closes and reloads the list on %i", async (status) => {
    failWith(status);

    expect(await confirmRefused(useDialog)).toEqual({ target: null, reloads: 1 });
  });

  it("stays open to try again on 500", async () => {
    failWith(500);

    expect(await confirmRefused(useDialog)).toEqual({ target: ROW, reloads: 0 });
  });
});

describe("activating a user", () => {
  it("leaves a dialog opened meanwhile for another user alone", async () => {
    const otherRow = { ...ROW, id: "u2" };
    const { result } = renderWithClient(useUserStatus);
    refuse.mockResolvedValue({ id: ROW.id, userName: "zoe", status: "ACTIVE" });

    await act(async () => {
      const activation = result.current.handleActivate(ROW);

      result.current.openDeactivate(otherRow);
      await activation;
    });

    expect(result.current.deactivateTarget).toEqual(otherRow);
  });
});

describe("user detail page, refused by the server", () => {
  it.each([
    { status: 404, isOpen: false, reloads: 1 },
    { status: 409, isOpen: false, reloads: 1 },
    { status: 500, isOpen: true, reloads: 0 },
  ])("delete and deactivate on $status", async ({ status, isOpen, reloads }) => {
    useAuthStore.setState({ user: { id: "admin", roles: ["ADMIN"] } as User });
    failWith(status);
    const { result, invalidate } = renderWithClient(() => useUserDetail("u1"));
    await waitFor(() => expect(result.current.user).toBeDefined());

    act(() => result.current.openDelete());
    await act(() => result.current.handleDelete());
    expect(result.current.deleteTarget !== null).toBe(isOpen);
    expect(invalidate).toHaveBeenCalledTimes(reloads);

    act(() => result.current.openDeactivate());
    await act(() => result.current.confirmDeactivate());
    expect(result.current.statusTarget !== null).toBe(isOpen);
    expect(invalidate).toHaveBeenCalledTimes(reloads * 2);
  });
});

describe.each([
  { status: 404, reloads: 1 },
  { status: 409, reloads: 1 },
  { status: 500, reloads: 0 },
])("actions without a dialog, refused with $status", ({ status, reloads }) => {
  it("a role change reloads the list only when it is out of date", async () => {
    failWith(status);
    const { result, invalidate } = renderWithClient(() => useInlineRole("u1", "TECHNICIAN"));

    await act(() => result.current.handleChange("MANAGER"));

    expect(result.current.current).toBe("TECHNICIAN");
    expect(invalidate).toHaveBeenCalledTimes(reloads);
  });

  it("a resent invite reloads the list only when it is out of date", async () => {
    failWith(status);
    const { result, invalidate } = renderWithClient(useInviteUser);

    await act(() => result.current.resendInvite("zoe@example.com", "TECHNICIAN"));

    expect(invalidate).toHaveBeenCalledTimes(reloads);
  });
});
