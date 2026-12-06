import { useQuery } from "@tanstack/react-query";

import { useUsersList } from "@/features/tasks/hooks/use-users-list";
import { getUser } from "@/features/users/api/users-api";

import { useChangeLogFilterOptions } from "./use-change-log";

const USER_LOOKUP_STALE_TIME = 5 * 60 * 1000;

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

/**
 * One person's name. Someone the lists do not hold (a later page of users, or a deleted
 * account) is looked up on their own; the answer is shared with the user's page.
 */
export const useUserName = (id: string) => {
  const { getUserName, isLoading: isListLoading } = useUserNames();
  const listedName = getUserName(id);
  const { data: fetchedUser, isPending: isLookupPending } = useQuery({
    queryKey: ["users", id],
    queryFn: () => getUser(id),
    enabled: !isListLoading && !listedName,
    retry: false,
    staleTime: USER_LOOKUP_STALE_TIME,
  });

  return {
    userName: listedName ?? fetchedUser?.userName,
    isLoading: isListLoading || (!listedName && isLookupPending),
  };
};
