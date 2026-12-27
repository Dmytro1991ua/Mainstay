import { useThemeAttributes } from "@/shared/hooks/use-theme-attributes";
import { AppLoader } from "@/shared/ui/app-loader";

export const RootPending = () => {
  // The root layout is not mounted yet, so the saved theme has to be applied here too.
  useThemeAttributes();

  return <AppLoader />;
};
