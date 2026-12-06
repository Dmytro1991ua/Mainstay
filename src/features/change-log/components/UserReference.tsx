import { Link } from "@tanstack/react-router";

import { formatUserName } from "@/shared/utils/formatters";

import { useUserNames } from "../hooks/use-user-names";

export const UserReference = ({ id }: { id: string }) => {
  const { getUserName, isLoading } = useUserNames();
  const userName = getUserName(id);

  if (userName) {
    return (
      <Link to="/users/$userId" params={{ userId: id }} className="text-accent hover:underline">
        {formatUserName(userName)}
      </Link>
    );
  }

  // Someone not found is most likely a deleted account; their id is all that is left.
  return (
    <span title={id} className="text-text-3">
      {isLoading ? "…" : "Unknown user"}
    </span>
  );
};
