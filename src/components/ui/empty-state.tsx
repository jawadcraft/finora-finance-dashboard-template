import { cn } from "@/lib/utils";

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  className,
  compact,
}: {
  icon?: React.ElementType;
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
  compact?: boolean;
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-3xl border border-dashed border-ink/10 bg-surface-2/50 px-6 text-center",
        compact ? "py-8" : "py-14",
        className,
      )}
    >
      {Icon ? (
        <span className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-accent/20 text-accent-strong dark:text-accent">
          <Icon className="h-5 w-5" />
        </span>
      ) : null}
      <p className="text-sm font-extrabold text-ink">{title}</p>
      {description ? (
        <p className="mt-1.5 max-w-sm text-xs leading-5 text-muted">{description}</p>
      ) : null}
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  );
}
