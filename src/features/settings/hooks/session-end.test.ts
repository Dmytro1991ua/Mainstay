import { QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook } from "@testing-library/react";
import { createElement, type ReactNode } from "react";
import { expect, it, vi } from "vitest";

import { queryClient } from "@/shared/lib/query-client";

import { useDeleteAccount } from "./use-delete-account";
import { useSignOutAllDevices } from "./use-sign-out-all-devices";

vi.mock("../api/settings-api", () => ({
  deleteAccount: () => Promise.resolve(),
  signOutAllDevices: () => Promise.resolve(),
}));
vi.mock("@tanstack/react-router", () => ({ useNavigate: () => vi.fn() }));

const wrapper = ({ children }: { children: ReactNode }) =>
  createElement(QueryClientProvider, { client: queryClient }, children);

it.each([
  { name: "deleting the account", useEndSession: useDeleteAccount },
  { name: "signing out everywhere", useEndSession: useSignOutAllDevices },
])("$name leaves no loaded data for the next person", async ({ useEndSession }) => {
  queryClient.setQueryData(["notifications"], ["private"]);
  const { result } = renderHook(() => useEndSession(), { wrapper });

  await act(() => result.current.mutateAsync());

  expect(queryClient.getQueryData(["notifications"])).toBeUndefined();
});
