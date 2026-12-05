import { useLocation } from "@tanstack/react-router";
import { useState } from "react";

import { useMediaQuery } from "@/shared/hooks/use-media-query";

import { DESKTOP_MEDIA_QUERY } from "./constants";

export const useNavDrawer = () => {
  const isDesktop = useMediaQuery(DESKTOP_MEDIA_QUERY);
  const pathname = useLocation({ select: (location) => location.pathname });
  // The page the drawer was opened on; null while it is closed.
  const [openedOn, setOpenedOn] = useState<string | null>(null);

  // Forget an open drawer once the sidebar takes over or the page changes, so it can't reappear.
  if (openedOn !== null && (isDesktop || openedOn !== pathname)) setOpenedOn(null);

  return {
    isNavOpen: openedOn === pathname && !isDesktop,
    openNav: () => setOpenedOn(pathname),
    setNavOpen: (isOpen: boolean) => setOpenedOn(isOpen ? pathname : null),
  };
};
