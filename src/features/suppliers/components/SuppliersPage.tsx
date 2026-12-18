import { Alert } from "@/shared/ui/alert";
import type { OnSetTableState, TableUrlState } from "@/shared/ui/data-table";
import { PageShell } from "@/shared/ui/page-shell";

import { useSupplierPermissions } from "../hooks/use-supplier-permissions";

import { SuppliersTable } from "./SuppliersTable";

type SuppliersPageProps = {
  tableState: TableUrlState;
  onSetTableState: OnSetTableState;
};

const READ_ONLY_MESSAGE = "Read-only — supplier edits require a manager or admin.";

export const SuppliersPage = ({ tableState, onSetTableState }: SuppliersPageProps) => {
  const { canManage } = useSupplierPermissions();

  return (
    <PageShell
      title="Suppliers"
      subtitle="Who you buy stock from, and how to reach them"
      alert={canManage ? null : <Alert>{READ_ONLY_MESSAGE}</Alert>}
    >
      <SuppliersTable tableState={tableState} onSetTableState={onSetTableState} />
    </PageShell>
  );
};
