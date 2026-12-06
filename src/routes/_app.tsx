import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";

import { useSyncRoles } from "@/features/auth";
import { cn } from "@/shared/lib/utils";
import { useAuthStore } from "@/shared/stores/auth-store";

import { CommandMenu } from "./-components/command-menu/CommandMenu";
import { CommandMenuProvider } from "./-components/command-menu/provider";
import { Header } from "./-components/header/Header";
import { MobileNav } from "./-components/sidebar/MobileNav";
import { Sidebar } from "./-components/sidebar/Sidebar";
import { useNavDrawer } from "./-components/sidebar/use-nav-drawer";

const AppLayout = () => {
  useSyncRoles();

  const { isNavOpen, openNav, setNavOpen } = useNavDrawer();

  return (
    <CommandMenuProvider>
      <div className={cn("flex h-dvh overflow-hidden")}>
        <Sidebar />
        <MobileNav open={isNavOpen} onOpenChange={setNavOpen} />
        <div className={cn("flex min-w-0 flex-1 flex-col overflow-hidden")}>
          <Header onOpenNav={openNav} />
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
      <CommandMenu onOpenNav={openNav} />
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
