import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { InlineLoader } from "./inline-loader";

describe("InlineLoader", () => {
  it("announces what is loading", () => {
    render(<InlineLoader label="Loading checklist…" />);

    expect(screen.getByRole("status")).toHaveTextContent("Loading checklist…");
  });
});
