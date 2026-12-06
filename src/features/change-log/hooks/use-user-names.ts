import { useUsersList } from "@/features/tasks/hooks/use-users-list";

import { useChangeLogFilterOptions } from "./use-change-log";

/**
 * Names for the user ids that entries point at (assignees, time-entry owners).
 * Reads the users list and the log's own list of people, so a person who is not on the
 * first page of users but changed something still resolves.
 */
export const useUserNames = () => {
  const { data: usersData, isPending } = useUsersList();
  const { data: filterOptions } = useChangeLogFilterOptions();

  const names = new Map<string, string>();
  filterOptions?.users.forEach(({ id, userName }) => names.set(id, userName));
  usersData?.pages.forEach((page) =>
    page.data.forEach(({ id, userName }) => names.set(id, userName)),
  );

  return { getUserName: (id: string) => names.get(id), isLoading: isPending };
};
