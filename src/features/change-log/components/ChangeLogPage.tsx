import { History } from "lucide-react";

import { useAuthStore } from "@/shared/stores/auth-store";
import { EmptyState } from "@/shared/ui/empty-state";
import { PageShell } from "@/shared/ui/page-shell";

import { NOT_RECORDED_NOTE, PAGE_SUBTITLE, PAGE_TITLE } from "../constants";

import { ChangeLogList } from "./ChangeLogList";

export const ChangeLogPage = () => {
  const canView =
    useAuthStore((s) => s.user)?.roles.some((r) => r === "ADMIN" || r === "MANAGER") ?? false;

  if (!canView) {
    return (
      <PageShell title={PAGE_TITLE} subtitle={PAGE_SUBTITLE}>
        <EmptyState
          icon={History}
          message="Managers only"
          description="The change log is available to admins and managers."
        />
      </PageShell>
    );
  }

  return (
    <PageShell title={PAGE_TITLE} subtitle={PAGE_SUBTITLE} variant="plain">
      <ChangeLogList />
      <p className="text-[12px] text-text-3">{NOT_RECORDED_NOTE}</p>
    </PageShell>
  );
};
