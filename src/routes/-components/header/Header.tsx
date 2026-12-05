import { Menu } from "lucide-react";

import { cn } from "@/shared/lib/utils";
import { ThemeToggleCycle } from "@/shared/ui/theme-toggle-cycle";

import { Breadcrumbs } from "./Breadcrumbs";
import { HeaderSearch } from "./HeaderSearch";
import { NotificationBell } from "./NotificationBell";
import { UserMenu } from "./UserMenu";

type HeaderProps = {
  /** Opens the navigation drawer; the button only shows below `lg`, where the sidebar is hidden. */
  onOpenNav: () => void;
};

export const Header = ({ onOpenNav }: HeaderProps) => {
  return (
    <header
      className={cn(
        "flex h-14.25 shrink-0 items-center gap-1 border-b border-border bg-panel px-pad min-[22.5rem]:gap-2 sm:gap-3",
      )}
    >
      <button
        type="button"
        onClick={onOpenNav}
        aria-label="Open navigation"
        className={cn(
          "flex size-9 shrink-0 items-center justify-center rounded-lg lg:hidden",
          "border border-border-2 bg-panel text-text-2",
          "transition-colors hover:bg-panel-2 hover:text-text",
        )}
      >
        <Menu className="size-4.5" />
      </button>
      <Breadcrumbs />
      <div className={cn("flex flex-1 justify-end sm:justify-center")}>
        <HeaderSearch />
      </div>
      {/* Below 20rem (large browser fonts) the page title needs the room; Settings keeps the theme. */}
      <div className="max-[20rem]:hidden">
        <ThemeToggleCycle />
      </div>
      <NotificationBell />
      <UserMenu />
    </header>
  );
};
