import { createFileRoute } from "@tanstack/react-router";

import { ChangeLogPage } from "@/features/change-log";
import { validateChangeLogSearch } from "@/features/change-log/search";
import type { OnSetChangeLogSearch } from "@/features/change-log/types";

const ChangeLogRoute = () => {
  const navigate = Route.useNavigate();
  const search = Route.useSearch();

  const onSetSearch: OnSetChangeLogSearch = (updater) => {
    navigate({ search: updater });
  };

  return <ChangeLogPage search={search} onSetSearch={onSetSearch} />;
};

export const Route = createFileRoute("/_app/change-log")({
  validateSearch: validateChangeLogSearch,
  component: ChangeLogRoute,
});
