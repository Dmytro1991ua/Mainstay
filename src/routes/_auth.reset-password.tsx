import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

import { InvalidLinkNotice, ResetPasswordPage } from "@/features/auth";

const searchSchema = z.object({ token: z.string().min(1).optional().catch(undefined) });

const ResetPasswordRoute = () => {
  const { token } = Route.useSearch();

  if (!token)
    return (
      <InvalidLinkNotice
        subtitle="The password reset link is incomplete. Open it again from your email, or request a new one."
        footerText="Need another? "
        footerLinkText="Request a new link"
        footerLinkTo="/forgot-password"
      />
    );

  return <ResetPasswordPage token={token} />;
};

export const Route = createFileRoute("/_auth/reset-password")({
  validateSearch: searchSchema,
  component: ResetPasswordRoute,
});
