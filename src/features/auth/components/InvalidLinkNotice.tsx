import { TriangleAlert } from "lucide-react";

import { AuthCard } from "./AuthCard";

type InvalidLinkNoticeProps = {
  subtitle: string;
  footerText: string;
  footerLinkText: string;
  footerLinkTo: string;
};

export const InvalidLinkNotice = (props: InvalidLinkNoticeProps) => (
  <AuthCard title="This link isn't valid" {...props}>
    <div className="flex justify-center py-8">
      <TriangleAlert className="size-16 text-text-2" strokeWidth={1.5} />
    </div>
  </AuthCard>
);
