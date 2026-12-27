import { ClipboardCheck } from "lucide-react";

import { cn } from "@/shared/lib/utils";

type BrandVariant = "default" | "inverted";

type BrandMarkProps = {
  variant?: BrandVariant;
  className?: string;
  iconClassName?: string;
};

export const BrandMark = ({ variant = "default", className, iconClassName }: BrandMarkProps) => {
  const isInverted = variant === "inverted";

  return (
    <div
      className={cn(
        "relative z-10 flex h-8.5 w-8.5 shrink-0 items-center justify-center rounded-[9px]",
        isInverted ? "border border-white/25 bg-white/15" : "bg-accent",
        className,
      )}
    >
      <ClipboardCheck
        className={cn("h-4.75 w-4.75", isInverted ? "text-white" : "text-on-accent", iconClassName)}
        strokeWidth={2}
      />
    </div>
  );
};

type BrandLogoProps = {
  /**
   * "inverted" — glass-effect icon box, white text: for dark/gradient backgrounds (auth panel).
   * "default"  — accent-colored icon box, themed text: for light surfaces (sidebar).
   */
  variant?: BrandVariant;
  showLabel?: boolean;
  className?: string;
};

export const BrandLogo = ({ variant = "default", showLabel = true, className }: BrandLogoProps) => (
  <div className={cn("flex items-center gap-2.5", className)}>
    <BrandMark variant={variant} />
    <span
      className={cn(
        "shrink-0 whitespace-nowrap text-lg font-semibold tracking-tight",
        "transition-[opacity,translate] duration-300 ease-in-out",
        variant === "inverted" ? "text-white" : "text-text",
        showLabel ? "translate-x-0 opacity-100" : "-translate-x-3 opacity-0",
      )}
    >
      Mainstay
    </span>
  </div>
);
