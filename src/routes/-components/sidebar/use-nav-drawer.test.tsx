import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { useNavDrawer } from "./use-nav-drawer";

const screenState = vi.hoisted(() => ({ isDesktop: false, pathname: "/tasks" }));

vi.mock("@/shared/hooks/use-media-query", () => ({ useMediaQuery: () => screenState.isDesktop }));
vi.mock("@tanstack/react-router", () => ({ useLocation: () => screenState.pathname }));

const openDrawer = () => {
  const view = renderHook(() => useNavDrawer());
  act(() => view.result.current.openNav());

  return view;
};

describe("navigation drawer", () => {
  beforeEach(() => Object.assign(screenState, { isDesktop: false, pathname: "/tasks" }));

  it("opens below the desktop width", () => {
    expect(openDrawer().result.current.isNavOpen).toBe(true);
  });

  it("stays closed after a trip to the desktop width and back", () => {
    const { result, rerender } = openDrawer();

    screenState.isDesktop = true;
    rerender();
    screenState.isDesktop = false;
    rerender();

    expect(result.current.isNavOpen).toBe(false);
  });

  it("closes when the page changes, for example with the browser's Back", () => {
    const { result, rerender } = openDrawer();

    screenState.pathname = "/dashboard";
    rerender();

    expect(result.current.isNavOpen).toBe(false);
  });
});
