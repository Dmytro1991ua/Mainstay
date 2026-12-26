import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { DataTable } from "@/shared/ui/data-table/DataTable";

import { useWorkOrderRequestColumns } from "./use-work-order-request-columns";

import type { WorkOrderRequest } from "../api/work-order-requests.api";

const buildRequest = (overrides: Partial<WorkOrderRequest> = {}): WorkOrderRequest => ({
  id: "r1",
  title: "AC is leaking",
  description: null,
  category: null,
  priority: "MEDIUM",
  status: "PENDING",
  assetId: null,
  requestedBy: "u1",
  reviewedBy: null,
  reviewedAt: null,
  rejectionReason: null,
  taskId: null,
  requester: { id: "u1", userName: "jane_doe", email: "jane@example.com" },
  reviewer: null,
  asset: null,
  createdAt: "2026-12-01T10:00:00.000Z",
  updatedAt: "2026-12-01T10:00:00.000Z",
  ...overrides,
});

const RequestsTableUnderTest = ({ request }: { request: WorkOrderRequest }) => {
  const columns = useWorkOrderRequestColumns();

  return (
    <DataTable
      columns={columns}
      data={[request]}
      tableId="work-order-requests-test"
      tableState={{}}
      onSetTableState={vi.fn()}
    />
  );
};

describe("work order request columns", () => {
  it("shows the requester's name and email", () => {
    render(<RequestsTableUnderTest request={buildRequest()} />);

    expect(screen.getByText("jane_doe")).toBeInTheDocument();
    expect(screen.getByText("jane@example.com")).toBeInTheDocument();
  });

  it("shows 'Deleted user' instead of crashing when the requester's account was deleted", () => {
    render(
      <RequestsTableUnderTest request={buildRequest({ requestedBy: null, requester: null })} />,
    );

    expect(screen.getByText("AC is leaking")).toBeInTheDocument();
    expect(screen.getByText("Deleted user")).toBeInTheDocument();
  });
});
