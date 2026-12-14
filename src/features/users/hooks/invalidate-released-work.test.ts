import { QueryClient } from "@tanstack/react-query";
import { describe, expect, it, vi } from "vitest";

import { ON_TIME_MAINTENANCE_KEY, REPORTS_KEY } from "@/features/reports/hooks/use-reports";

import { invalidateReleasedWork } from "./invalidate-released-work";

describe("invalidateReleasedWork", () => {
  it("refreshes both reports that group tasks by their current assignee", () => {
    const queryClient = new QueryClient();
    const invalidateQueries = vi.spyOn(queryClient, "invalidateQueries");

    invalidateReleasedWork(queryClient);

    const invalidatedKeys = invalidateQueries.mock.calls.map(([filters]) => filters?.queryKey);
    expect(invalidatedKeys).toContainEqual([`${REPORTS_KEY}-technicians`]);
    expect(invalidatedKeys).toContainEqual([ON_TIME_MAINTENANCE_KEY]);
  });
});
