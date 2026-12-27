import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { useUiStore } from "@/shared/stores/ui-store";

import { RootPending } from "./RootPending";

describe("RootPending", () => {
  beforeEach(() => {
    // jsdom has no matchMedia; the theme hook reads it.
    vi.stubGlobal("matchMedia", () => ({
      matches: false,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    }));
  });

  afterEach(() => {
    // Unmount first: a mounted loader would re-read matchMedia after the stub is gone.
    cleanup();
    useUiStore.setState({ themePreference: "system", accent: "blue" });
    delete document.documentElement.dataset.theme;
    delete document.documentElement.dataset.accent;
    vi.unstubAllGlobals();
  });

  it("shows the branded loader", () => {
    render(<RootPending />);

    expect(screen.getByRole("status")).toHaveTextContent("Mainstay");
    expect(screen.getByRole("status")).toHaveTextContent("Loading…");
  });

  it("applies the saved theme and accent while the app is still starting", () => {
    useUiStore.setState({ themePreference: "dark", accent: "violet" });

    render(<RootPending />);

    expect(document.documentElement.dataset.theme).toBe("dark");
    expect(document.documentElement.dataset.accent).toBe("violet");
  });
});
