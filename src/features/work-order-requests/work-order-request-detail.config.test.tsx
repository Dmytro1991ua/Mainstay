import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { getWorkOrderRequestDetailFields } from "./work-order-request-detail.config";

import type { WorkOrderRequest } from "./api/work-order-requests.api";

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

const renderRequestedBy = (request: WorkOrderRequest) => {
  const field = getWorkOrderRequestDetailFields(request).find((f) => f.label === "Requested by");

  if (!field) throw new Error("Requested by field is missing");

  render(<div>{field.value}</div>);
};

describe("getWorkOrderRequestDetailFields", () => {
  it("shows the requester's name and email", () => {
    renderRequestedBy(buildRequest());

    expect(screen.getByText(/jane_doe/)).toBeInTheDocument();
    expect(screen.getByText("jane@example.com")).toBeInTheDocument();
  });

  it("shows 'Deleted user' when the requester's account was deleted", () => {
    renderRequestedBy(buildRequest({ requestedBy: null, requester: null }));

    expect(screen.getByText("Deleted user")).toBeInTheDocument();
  });
});
