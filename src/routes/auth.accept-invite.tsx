import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

import { AcceptInvitePage, InvalidLinkNotice } from "@/features/auth";

import { AuthLayout } from "./-components/AuthLayout";

const searchSchema = z.object({ token: z.string().min(1).optional().catch(undefined) });

const AcceptInviteRoute = () => {
  const { token } = Route.useSearch();
  return (
    <AuthLayout skipAuthRedirect>
      {token ? (
        <AcceptInvitePage token={token} />
      ) : (
        <InvalidLinkNotice
          subtitle="The invitation link is incomplete. Open it again from your email, or ask your administrator for a new invitation."
          footerText="Already have an account? "
          footerLinkText="Sign in"
          footerLinkTo="/login"
        />
      )}
    </AuthLayout>
  );
};

export const Route = createFileRoute("/auth/accept-invite")({
  validateSearch: searchSchema,
  component: AcceptInviteRoute,
});
