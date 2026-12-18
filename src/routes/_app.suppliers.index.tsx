import { createFileRoute } from "@tanstack/react-router";

import { SuppliersPage } from "@/features/suppliers";
import { validateTableSearch } from "@/shared/ui/data-table";
import type { OnSetTableState } from "@/shared/ui/data-table";

const SuppliersRoute = () => {
  const navigate = Route.useNavigate();
  const tableState = Route.useSearch();

  const onSetTableState: OnSetTableState = (updater) => {
    navigate({ search: updater });
  };

  return <SuppliersPage tableState={tableState} onSetTableState={onSetTableState} />;
};

export const Route = createFileRoute("/_app/suppliers/")({
  validateSearch: validateTableSearch,
  component: SuppliersRoute,
});
