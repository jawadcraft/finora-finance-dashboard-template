import { cn } from "@/lib/utils";

export function Skeleton({ className }: { className?: string }) {
  return (
    <div className={cn("skeleton", className)} aria-hidden>
      <div className="skeleton-shimmer" />
    </div>
  );
}

export function SkeletonCard({ className }: { className?: string }) {
  return (
    <div className={cn("skeleton-card", className)}>
      <Skeleton className="skeleton-card-label" />
      <Skeleton className="skeleton-card-value" />
      <Skeleton className="skeleton-card-caption" />
      <Skeleton className="skeleton-card-chart" />
    </div>
  );
}

export function PageSkeleton() {
  return (
    <div className="page-skeleton" aria-busy="true" aria-label="Loading page">
      <div className="page-skeleton-head">
        <Skeleton className="skeleton-meta" />
        <Skeleton className="skeleton-heading" />
        <Skeleton className="skeleton-lede" />
      </div>
      <div className="page-skeleton-grid">
        {Array.from({ length: 4 }).map((_, index) => (
          <SkeletonCard key={index} />
        ))}
      </div>
      <Skeleton className="skeleton-page-chart" />
    </div>
  );
}
