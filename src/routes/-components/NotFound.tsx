import { Link } from "@tanstack/react-router";
import { SearchX } from "lucide-react";

import { Button } from "@/shared/ui/button";
import { EmptyState } from "@/shared/ui/empty-state";

export const NotFound = () => (
  <div className="flex min-h-dvh flex-col bg-bg p-pad">
    <EmptyState
      icon={SearchX}
      message="Page not found"
      description="The address doesn't match any page in Mainstay."
      action={
        <Button asChild>
          <Link to="/">Back to Mainstay</Link>
        </Button>
      }
    />
  </div>
);
