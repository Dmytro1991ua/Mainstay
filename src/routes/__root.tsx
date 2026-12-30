import { createRootRoute, Outlet } from "@tanstack/react-router";
import { Toaster } from "sonner";

import { bootstrapAuth } from "@/features/auth";
import { useThemeAttributes } from "@/shared/hooks/use-theme-attributes";

import { NotFound } from "./-components/NotFound";
import { RootPending } from "./-components/RootPending";

const RootComponent = () => {
  useThemeAttributes();
  return (
    <>
      <Outlet />
      <Toaster position="top-right" gap={8} />
    </>
  );
};

export const Route = createRootRoute({
  beforeLoad: () => bootstrapAuth(),
  pendingComponent: RootPending,
  pendingMs: 0,
  component: RootComponent,
  notFoundComponent: NotFound,
});
