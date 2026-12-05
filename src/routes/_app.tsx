import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { useState } from "react";

import { useSyncRoles } from "@/features/auth";
import { useMediaQuery } from "@/shared/hooks/use-media-query";
import { cn } from "@/shared/lib/utils";
import { useAuthStore } from "@/shared/stores/auth-store";

import { CommandMenu } from "./-components/command-menu/CommandMenu";
import { CommandMenuProvider } from "./-components/command-menu/provider";
import { Header } from "./-components/header/Header";
import { DESKTOP_MEDIA_QUERY } from "./-components/sidebar/constants";
import { MobileNav } from "./-components/sidebar/MobileNav";
import { Sidebar } from "./-components/sidebar/Sidebar";

const AppLayout = () => {
  useSyncRoles();

  const [navOpen, setNavOpen] = useState(false);
  const isDesktop = useMediaQuery(DESKTOP_MEDIA_QUERY);

  return (
    <CommandMenuProvider>
      <div className={cn("flex h-dvh overflow-hidden")}>
        <Sidebar />
        <MobileNav open={navOpen && !isDesktop} onOpenChange={setNavOpen} />
        <div className={cn("flex min-w-0 flex-1 flex-col overflow-hidden")}>
          <Header onOpenNav={() => setNavOpen(true)} />
          <main
            className={cn("flex flex-col flex-1 overflow-hidden p-pad")}
            style={{
              background: "linear-gradient(135deg, var(--bg-gradient-start) 0%, var(--bg) 65%)",
            }}
          >
            <Outlet />
          </main>
        </div>
      </div>
      <CommandMenu onOpenNav={() => setNavOpen(true)} />
    </CommandMenuProvider>
  );
};

export const Route = createFileRoute("/_app")({
  beforeLoad: ({ location }) => {
    if (useAuthStore.getState().status !== "authenticated") {
      throw redirect({ to: "/login", search: { redirect: location.href } });
    }
  },
  component: AppLayout,
});
