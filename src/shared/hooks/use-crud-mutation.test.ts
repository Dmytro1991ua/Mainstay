import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook } from "@testing-library/react";
import { AxiosError } from "axios";
import { createElement, type ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";

import { useMutation } from "./use-crud";

const failWithStatus = async (status: number) => {
  const queryClient = new QueryClient();
  const invalidate = vi.spyOn(queryClient, "invalidateQueries");
  const wrapper = ({ children }: { children: ReactNode }) =>
    createElement(QueryClientProvider, { client: queryClient }, children);
  const error = new AxiosError("failed", "ERR", undefined, undefined, { status } as never);

  const { result } = renderHook(
    () => useMutation("tasks", () => Promise.reject(error), { alsoInvalidate: ["users"] }),
    { wrapper },
  );
  await act(async () => {
    await expect(result.current.mutateAsync(undefined)).rejects.toBe(error);
  });

  return invalidate.mock.calls.map(([filters]) => filters?.queryKey);
};

describe("useMutation after a refusal", () => {
  it.each([404, 409])(
    "reloads the lists on %i, as the record changed or is gone",
    async (status) => {
      expect(await failWithStatus(status)).toEqual([["tasks"], ["users"]]);
    },
  );

  it.each([400, 500])("leaves the lists alone on %i", async (status) => {
    expect(await failWithStatus(status)).toEqual([]);
  });
});
