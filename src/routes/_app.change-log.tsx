import { createFileRoute } from "@tanstack/react-router";

import { ChangeLogPage } from "@/features/change-log";

export const Route = createFileRoute("/_app/change-log")({
  component: ChangeLogPage,
});
