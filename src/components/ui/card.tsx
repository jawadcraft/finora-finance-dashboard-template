import { cn } from "@/lib/utils";

export function Card({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "rounded-card border border-ink/[0.07] bg-surface shadow-card",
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
    <Card className={cn(!noPadding && "p-5 sm:p-6", className)} {...props}>
      {title || action ? (
        <div className={cn("mb-5 flex items-start justify-between gap-3", headerClassName)}>
          <div className="min-w-0">
            {title ? (
              <h2 className="text-[15px] font-extrabold tracking-tight text-ink">{title}</h2>
            ) : null}
            {subtitle ? (
              <p className="mt-1 text-xs font-medium leading-5 text-muted">{subtitle}</p>
            ) : null}
          </div>
          {action ? <div className="shrink-0">{action}</div> : null}
        </div>
      ) : null}
      <div className={bodyClassName}>{children}</div>
    </Card>
  );
}
