import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { useAuthStore, type User } from "@/shared/stores/auth-store";

import { useUsersData } from "./use-users";

import type { ReactNode } from "react";

const getUsers = vi.fn();

vi.mock("../api/users-api", () => ({
  getUsers: (...args: unknown[]) => getUsers(...args),
  getPendingInvites: vi.fn().mockResolvedValue([]),
}));

const wrapper = ({ children }: { children: ReactNode }) => (
  <QueryClientProvider client={new QueryClient()}>{children}</QueryClientProvider>
);

beforeEach(() => {
  vi.clearAllMocks();
  getUsers.mockResolvedValue({ data: [], meta: { page: 1, pages: 1, total: 0, limit: 100 } });
  useAuthStore.setState({ user: { id: "u1", roles: ["ADMIN"] } as User });
});

describe("useUsersData search", () => {
  it("asks the server, so people beyond the first page are found", async () => {
    renderHook(() => useUsersData({ search: "  Zoe " }), { wrapper });

    await waitFor(() =>
      expect(getUsers).toHaveBeenCalledWith(expect.objectContaining({ search: "zoe" })),
    );
  });

  it("cuts a very long search to what the server accepts", async () => {
    renderHook(() => useUsersData({ search: "a".repeat(300) }), { wrapper });

    await waitFor(() => expect(getUsers).toHaveBeenCalled());
    expect(getUsers.mock.calls[0]?.[0]?.search).toHaveLength(254);
  });

  it("sends no search when the box is empty", async () => {
    renderHook(() => useUsersData({}), { wrapper });

    await waitFor(() => expect(getUsers).toHaveBeenCalled());
    expect(getUsers.mock.calls[0]?.[0]?.search).toBeUndefined();
  });

  it("keeps a user found by the name as it is shown", async () => {
    getUsers.mockResolvedValue({
      data: [{ id: "u2", email: "zk@example.com", userName: "zoe_konst", roles: ["TECHNICIAN"] }],
      meta: { page: 1, pages: 1, total: 1, limit: 100 },
    });

    const { result } = renderHook(() => useUsersData({ search: "Zoe Konst" }), { wrapper });

    await waitFor(() => expect(result.current.rows).toHaveLength(1));
  });
});
