import { renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { useUiStore } from "@/shared/stores/ui-store";

import { useCommandItems } from "./use-command-items";

vi.mock("@tanstack/react-router", () => ({ useNavigate: () => vi.fn() }));
vi.mock("@/features/auth", () => ({ useLogout: () => ({ mutate: vi.fn() }) }));

const renderItemsOnScreen = (isDesktop: boolean) => {
  vi.stubGlobal("matchMedia", () => ({
    matches: isDesktop,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  }));
  const openNavigation = vi.fn();
  const { result } = renderHook(() => useCommandItems(openNavigation));
  const item = result.current.find(({ id }) => id === "action:sidebar");

  return { item, openNavigation };
};

describe("sidebar command", () => {
  beforeEach(() => useUiStore.setState({ sidebarCollapsed: false }));

  it("opens the navigation drawer below the desktop width", () => {
    const { item, openNavigation } = renderItemsOnScreen(false);

    item?.onSelect();

    expect(item?.label).toBe("Open navigation");
    expect(openNavigation).toHaveBeenCalledOnce();
  });

  it("collapses the sidebar on desktop", () => {
    const { item, openNavigation } = renderItemsOnScreen(true);

    item?.onSelect();

    expect(item?.label).toBe("Collapse sidebar");
    expect(openNavigation).not.toHaveBeenCalled();
  });
});
