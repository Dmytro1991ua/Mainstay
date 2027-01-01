import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

import { LoginPage } from "@/features/auth";
import { isOwnSitePath } from "@/features/auth/utils";

const loginSearchSchema = z.object({
  redirect: z.string().refine(isOwnSitePath).optional().catch(undefined),
  // Why the user landed here without signing out themselves.
  reason: z.enum(["deactivated"]).optional(),
});

export const Route = createFileRoute("/_auth/login")({
  validateSearch: loginSearchSchema,
  component: LoginPage,
});
