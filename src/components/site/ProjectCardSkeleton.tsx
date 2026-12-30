import { cn } from "@/lib/utils";

/**
 * Asymmetric portfolio card skeleton matching the exact geometry of Work cards
 * (16:10 browser preview frame with structured shimmer + mono label + display title + summary + action circle).
 */
export function ProjectCardSkeleton({ className }: { className?: string | undefined }) {
  return (
    <div
      aria-hidden="true"
      data-skeleton-card
      className={cn("select-none", className)}
    >
      <div className="relative rounded-xl ring-1 ring-ivory/15 shadow-deep">
        <div className="relative aspect-[16/10] overflow-hidden rounded-lg bg-navy">
          {/* Faux browser chrome bar matching SiteMock */}
          <div className="absolute inset-x-0 top-0 z-10 flex h-[6%] min-h-3.5 items-center gap-[1%] border-b border-ivory/10 bg-charcoal px-[2%]">
            <span className="aspect-square h-[36%] rounded-full bg-ivory/25" />
            <span className="aspect-square h-[36%] rounded-full bg-ivory/25" />
            <span className="aspect-square h-[36%] rounded-full bg-ivory/25" />
            <span className="ml-[3%] h-[42%] w-[30%] rounded-full bg-ivory/15" />
          </div>

          {/* Shimmering preview canvas with subtle editorial wireframe blocks */}
          <div className="skeleton-surface absolute inset-0 top-[6%] flex flex-col justify-between p-6 md:p-8">
            <div className="flex items-center justify-between opacity-45">
              <div className="h-2.5 w-16 rounded-full bg-ivory/20" />
              <div className="flex gap-2">
                <div className="h-2 w-8 rounded-full bg-ivory/15" />
                <div className="h-2 w-8 rounded-full bg-ivory/15" />
                <div className="h-2 w-8 rounded-full bg-ivory/15" />
              </div>
            </div>

            <div className="my-auto space-y-3 opacity-55">
              <div className="h-2.5 w-24 rounded-full bg-gold/30" />
              <div className="h-7 w-2/3 rounded-md bg-ivory/20 md:h-9" />
              <div className="h-3 w-1/2 rounded-full bg-ivory/15" />
              <div className="pt-2">
                <div className="h-7 w-28 rounded-full bg-ivory/20" />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3 opacity-40">
              <div className="h-12 rounded-md bg-ivory/15 md:h-16" />
              <div className="h-12 rounded-md bg-ivory/15 md:h-16" />
              <div className="h-12 rounded-md bg-ivory/15 md:h-16" />
            </div>
          </div>
        </div>
      </div>

      {/* Metadata footer skeleton */}
      <div className="mt-5 flex items-start justify-between gap-4">
        <div className="min-w-0 flex-1 space-y-2.5">
          <div className="skeleton-surface h-3 w-40 rounded-full" />
          <div className="skeleton-surface h-8 w-3/4 max-w-[280px] rounded-md md:h-9" />
          <div className="skeleton-surface h-4 w-5/6 max-w-[360px] rounded-full" />
        </div>
        <div className="skeleton-surface mt-2 h-11 w-11 shrink-0 rounded-full border border-ivory/15" />
      </div>
    </div>
  );
}
