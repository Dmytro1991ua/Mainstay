import { createMemoryHistory, createRouter, RouterProvider } from "@tanstack/react-router";
import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { routeTree } from "@/routeTree.gen";

vi.mock("../hooks/use-bootstrap-auth", () => ({ bootstrapAuth: vi.fn() }));

const renderAt = (url: string) => {
  // jsdom has no matchMedia; the root layout reads it to pick the theme.
  vi.stubGlobal("matchMedia", () => ({
    matches: false,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  }));
  const router = createRouter({
    routeTree,
    history: createMemoryHistory({ initialEntries: [url] }),
  });
  render(<RouterProvider router={router} />);
};

describe("email links opened without a token", () => {
  it.each([
    ["/reset-password", "Request a new link"],
    ["/reset-password?token=", "Request a new link"],
    ["/auth/accept-invite", "Sign in"],
  ])("%s explains the problem and offers a way out", async (url, linkText) => {
    renderAt(url);

    expect(await screen.findByRole("heading", { name: "This link isn't valid" })).toBeVisible();
    expect(screen.getByRole("link", { name: linkText })).toBeVisible();
  });
});
