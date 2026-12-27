import { BrandMark } from "./brand-logo";

/** Small branded loader for one section of a page that has no skeleton. */
export const InlineLoader = ({ label }: { label: string }) => (
  <div role="status" className="flex items-center gap-2.5 text-sm text-text-3">
    <div aria-hidden className="relative flex">
      <span className="absolute inset-0 rounded-md border border-accent opacity-0 motion-safe:animate-loader-ring" />
      <BrandMark
        className="h-6 w-6 rounded-md motion-safe:animate-pulse"
        iconClassName="h-3.5 w-3.5"
      />
    </div>
    {label}
  </div>
);
