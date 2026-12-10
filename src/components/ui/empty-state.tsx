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
        "fin-flex fin-flex-col fin-items-center fin-justify-center fin-rounded-3xl fin-border fin-border-dashed fin-border-ink-10 fin-bg-surface-2-50 fin-px-6 fin-text-center",
        compact ? "fin-py-8" : "fin-py-14",
        className,
      )}
    >
      {Icon ? (
        <span className="fin-mb-4 fin-flex fin-h-12 fin-w-12 fin-items-center fin-justify-center fin-rounded-2xl fin-bg-accent-20 fin-text-accent-strong fin-dark-text-accent">
          <Icon className="fin-h-5 fin-w-5" />
        </span>
      ) : null}
      <p className="fin-text-sm fin-font-extrabold fin-text-ink">{title}</p>
      {description ? (
        <p className="fin-mt-1-5 fin-max-w-sm fin-text-xs fin-leading-5 fin-text-muted">{description}</p>
      ) : null}
      {action ? <div className="fin-mt-4">{action}</div> : null}
    </div>
  );
}
