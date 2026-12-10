import { cn } from "@/lib/utils";

export function Card({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("card", className)} {...props} />;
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
    <Card className={cn(!noPadding && "section-card", className)} {...props}>
      {title || action ? (
        <div className={cn("section-card-header", headerClassName)}>
          <div className="section-card-heading">
            {title ? <h2 className="section-card-title">{title}</h2> : null}
            {subtitle ? <p className="section-card-subtitle">{subtitle}</p> : null}
          </div>
          {action ? <div className="section-card-action">{action}</div> : null}
        </div>
      ) : null}
      <div className={bodyClassName}>{children}</div>
    </Card>
  );
}
