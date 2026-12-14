import { BarChart3 } from "lucide-react";

import { cn } from "@/shared/lib/utils";
import { useAuthStore } from "@/shared/stores/auth-store";
import type { OnSetTableState, TableUrlState } from "@/shared/ui/data-table";
import { EmptyState } from "@/shared/ui/empty-state";
import { PageShell } from "@/shared/ui/page-shell";

import { PLAIN_LAYOUT_TABS, REPORT_TABS } from "../config";

import { AssetReliabilityReport } from "./AssetReliabilityReport";
import { OnTimeMaintenanceReport } from "./OnTimeMaintenanceReport";
import { SpendReport } from "./SpendReport";
import { TechnicianWorkloadReport } from "./TechnicianWorkloadReport";
import { ThroughputReport } from "./ThroughputReport";

import type { ReportTab } from "../types";

type ReportsPageProps = {
  activeTab: ReportTab;
  onTabChange: (tab: ReportTab) => void;
  tableState: TableUrlState;
  onSetTableState: OnSetTableState;
};

export const ReportsPage = ({
  activeTab,
  onTabChange,
  tableState,
  onSetTableState,
}: ReportsPageProps) => {
  const canView =
    useAuthStore((s) => s.user)?.roles.some((r) => r === "ADMIN" || r === "MANAGER") ?? false;

  if (!canView) {
    return (
      <PageShell title="Reports" subtitle="Operational analytics across assets and tasks">
        <EmptyState
          icon={BarChart3}
          message="Managers only"
          description="Reports are available to admins and managers."
        />
      </PageShell>
    );
  }

  const tabControl = (
    <div className="inline-flex max-w-full shrink-0 gap-0.5 self-start overflow-x-auto rounded-[10px] border border-border-2 bg-panel p-1">
      {REPORT_TABS.map(({ key, label }) => (
        <button
          key={key}
          type="button"
          onClick={() => onTabChange(key)}
          className={cn(
            "shrink-0 rounded-[7px] px-3 py-1.5 text-[12.5px] font-medium transition-colors",
            activeTab === key
              ? "bg-accent text-white shadow-sm"
              : "text-text-2 hover:bg-panel-2 hover:text-text",
          )}
        >
          {label}
        </button>
      ))}
    </div>
  );

  return (
    <PageShell
      title="Reports"
      subtitle="Operational analytics across assets and tasks"
      variant={PLAIN_LAYOUT_TABS.includes(activeTab) ? "plain" : "card"}
      toolbar={tabControl}
    >
      {activeTab === "throughput" && <ThroughputReport />}
      {activeTab === "onTime" && (
        <OnTimeMaintenanceReport tableState={tableState} onSetTableState={onSetTableState} />
      )}
      {activeTab === "spend" && <SpendReport />}
      {activeTab === "reliability" && (
        <AssetReliabilityReport tableState={tableState} onSetTableState={onSetTableState} />
      )}
      {activeTab === "technicians" && (
        <TechnicianWorkloadReport tableState={tableState} onSetTableState={onSetTableState} />
      )}
    </PageShell>
  );
};
