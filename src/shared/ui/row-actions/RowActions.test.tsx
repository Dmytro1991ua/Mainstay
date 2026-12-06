import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { RowActions } from ".";

describe("RowActions", () => {
  it("renders nothing when there is no action to offer", () => {
    const { container } = render(<RowActions label="Task" />);

    expect(container).toBeEmptyDOMElement();
  });

  it("renders a button for each action offered", () => {
    render(<RowActions label="Task" onEdit={vi.fn()} />);

    expect(screen.getByRole("button", { name: /Task/ })).toBeInTheDocument();
  });
});
