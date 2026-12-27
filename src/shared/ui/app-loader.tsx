import { BrandMark } from "./brand-logo";

export const AppLoader = () => (
  <div role="status" className="flex h-dvh flex-col items-center justify-center px-6">
    <div className="flex flex-col items-center animate-in fade-in duration-500 motion-safe:zoom-in-95">
      <div aria-hidden className="relative">
        <div className="absolute -inset-10 rounded-full bg-accent/20 blur-2xl" />
        <div className="absolute inset-0 rounded-[20px] border-2 border-accent opacity-0 motion-safe:animate-loader-ring" />
        <div className="absolute inset-0 rounded-[20px] border-2 border-accent opacity-0 motion-safe:animate-loader-ring motion-safe:[animation-delay:1.1s]" />
        <BrandMark
          className="h-18 w-18 rounded-[20px] shadow-lg shadow-accent/30 motion-safe:animate-loader-float"
          iconClassName="h-9 w-9"
        />
      </div>

      <p className="relative mt-9 text-2xl font-semibold tracking-tight text-text">Mainstay</p>
      <p className="relative mt-1 text-sm text-text-2">Maintenance &amp; Inventory</p>

      <div aria-hidden className="relative mt-6 h-1 w-44 overflow-hidden rounded-full bg-border">
        <div className="h-full w-2/5 rounded-full bg-accent motion-safe:animate-loader-sweep motion-reduce:w-full motion-reduce:animate-pulse" />
      </div>
      <span className="sr-only">Loading…</span>
    </div>
  </div>
);
