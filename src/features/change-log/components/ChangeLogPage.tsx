import { History } from "lucide-react";

import { useAuthStore } from "@/shared/stores/auth-store";
import { EmptyState } from "@/shared/ui/empty-state";
import { PageShell } from "@/shared/ui/page-shell";

import { NOT_RECORDED_NOTE, PAGE_SUBTITLE, PAGE_TITLE } from "../constants";
import { useChangeLogFilters } from "../hooks/use-change-log-filters";

import { ChangeLogFilterBar } from "./ChangeLogFilterBar";
import { ChangeLogList } from "./ChangeLogList";

import type { ChangeLogFilters } from "../api/change-log-api";
import type { OnSetChangeLogSearch } from "../types";

type ChangeLogPageProps = {
  search: ChangeLogFilters;
  onSetSearch: OnSetChangeLogSearch;
};

export const ChangeLogPage = ({ search, onSetSearch }: ChangeLogPageProps) => {
  const filters = useChangeLogFilters(search, onSetSearch);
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
    <PageShell
      title={PAGE_TITLE}
      subtitle={PAGE_SUBTITLE}
      toolbar={<ChangeLogFilterBar filters={filters} />}
      variant="plain"
    >
      <ChangeLogList
        filters={filters.queryFilters}
        hasActiveFilters={filters.hasActiveFilters}
        onClearFilters={filters.clearFilters}
      />
      <p className="text-[12px] text-text-3">{NOT_RECORDED_NOTE}</p>
    </PageShell>
  );
};
