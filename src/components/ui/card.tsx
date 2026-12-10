import { cn } from "@/lib/utils";

export function Card({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "fin-rounded-card fin-border fin-border-ink-0-07 fin-bg-surface fin-shadow-card",
        className,
      )}
      {...props}
    />
  );
}

interface SectionCardProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  title?: React.ReactNode;
  subtitle?: React.ReactNode;
  action?: React.ReactNode;
  headerClassName?: string;
  bodyClassName?: string;
  noPadding?: boolean;
}

export function SectionCard({
  title,
  subtitle,
  action,
  children,
  className,
  headerClassName,
  bodyClassName,
  noPadding,
  ...props
}: SectionCardProps) {
  return (
    <Card className={cn(!noPadding && "fin-p-5 fin-sm-p-6", className)} {...props}>
      {title || action ? (
        <div className={cn("fin-mb-5 fin-flex fin-items-start fin-justify-between fin-gap-3", headerClassName)}>
          <div className="fin-min-w-0">
            {title ? (
              <h2 className="fin-text-15px fin-font-extrabold fin-tracking-tight fin-text-ink">{title}</h2>
            ) : null}
            {subtitle ? (
              <p className="fin-mt-1 fin-text-xs fin-font-medium fin-leading-5 fin-text-muted">{subtitle}</p>
            ) : null}
          </div>
          {action ? <div className="fin-shrink-0">{action}</div> : null}
        </div>
      ) : null}
      <div className={bodyClassName}>{children}</div>
    </Card>
  );
}
