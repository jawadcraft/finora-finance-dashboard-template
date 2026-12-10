import { cn } from "@/lib/utils";

export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn("fin-relative fin-overflow-hidden fin-rounded-2xl fin-bg-ink-0-06", className)}
      aria-hidden
    >
      <div className="fin-absolute fin-inset-0 fin-neg-translate-x-full fin-animate-shimmer fin-bg-gradient-to-r fin-from-transparent fin-via-white-40 fin-to-transparent fin-dark-via-white-5" />
    </div>
  );
}

export function SkeletonCard({ className }: { className?: string }) {
  return (
    <div className={cn("fin-rounded-card fin-border fin-border-ink-0-07 fin-bg-surface fin-p-6 fin-shadow-card", className)}>
      <Skeleton className="fin-h-3 fin-w-24" />
      <Skeleton className="fin-mt-5 fin-h-8 fin-w-40" />
      <Skeleton className="fin-mt-3 fin-h-3 fin-w-32" />
      <Skeleton className="fin-mt-8 fin-h-24 fin-w-full" />
    </div>
  );
}

export function PageSkeleton() {
  return (
    <div className="fin-space-y-5" aria-busy="true" aria-label="Loading page">
      <div className="fin-space-y-2">
        <Skeleton className="fin-h-3 fin-w-24" />
        <Skeleton className="fin-h-8 fin-w-56" />
        <Skeleton className="fin-h-3 fin-w-80 fin-max-w-full" />
      </div>
      <div className="fin-grid fin-grid-cols-1 fin-gap-3 fin-sm-grid-cols-2 fin-xl-grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <SkeletonCard key={index} />
        ))}
      </div>
      <Skeleton className="fin-h-96 fin-w-full fin-rounded-24px" />
    </div>
  );
}
