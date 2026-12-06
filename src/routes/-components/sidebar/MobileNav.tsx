import { cn } from "@/shared/lib/utils";
import { Sheet, SheetContent, SheetTitle } from "@/shared/ui/sheet";

import { SidebarContent } from "./Sidebar";

type MobileNavProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

/** Slide-in navigation for screens below `lg`, where the sidebar is hidden. */
export const MobileNav = ({ open, onOpenChange }: MobileNavProps) => (
  <Sheet open={open} onOpenChange={onOpenChange}>
    <SheetContent
      side="left"
      aria-describedby={undefined}
      className={cn("w-64 max-w-[85vw] border-r border-border")}
    >
      <SheetTitle className="sr-only">Navigation</SheetTitle>
      <SidebarContent collapsed={false} onNavigate={() => onOpenChange(false)} />
    </SheetContent>
  </Sheet>
);
