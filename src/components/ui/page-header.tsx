import Link from "next/link";
import { ChevronRight, Home } from "lucide-react";
import { cn } from "@/lib/utils";

export interface Crumb {
  label: string;
  href?: string;
}

export function Breadcrumbs({ items, className }: { items: Crumb[]; className?: string }) {
  return (
    <nav aria-label="Breadcrumb" className={cn("breadcrumbs", className)}>
      <ol className="breadcrumbs__list">
        <li className="breadcrumbs__item">
          <Link href="/" className="breadcrumbs__link" aria-label="Home">
            <Home size={11} />
          </Link>
        </li>
        {items.map((item, index) => (
          <li key={`${item.label}-${index}`} className="breadcrumbs__item">
            <ChevronRight className="breadcrumbs__sep" size={11} aria-hidden />
            {item.href && index < items.length - 1 ? (
              <Link href={item.href} className="breadcrumbs__link">
                {item.label}
              </Link>
            ) : (
              <span className={index === items.length - 1 ? "breadcrumbs__current" : undefined}>
                {item.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

export function PageHeader({
  title,
  description,
  breadcrumbs,
  actions,
  eyebrow,
  className,
}: {
  title: React.ReactNode;
  description?: React.ReactNode;
  breadcrumbs?: Crumb[];
  actions?: React.ReactNode;
  eyebrow?: string;
  className?: string;
}) {
  return (
    <div className={cn("page-header", className)}>
      <div className="page-header__main">
        {breadcrumbs ? (
          <Breadcrumbs items={breadcrumbs} />
        ) : eyebrow ? (
          <p className="page-header__eyebrow">{eyebrow}</p>
        ) : null}
        <h1 className="page-header__title">{title}</h1>
        {description ? <p className="page-header__description">{description}</p> : null}
      </div>
      {actions ? <div className="page-header__actions">{actions}</div> : null}
    </div>
  );
}
