import { cn } from "@/lib/utils";

type BadgeVariant = "neutral" | "accent" | "positive" | "negative" | "warning" | "sand" | "dark";

const VARIANTS: Record<BadgeVariant, string> = {
  neutral: "badge-neutral",
  accent: "badge-accent",
  positive: "badge-positive",
  negative: "badge-negative",
  warning: "badge-warning",
  sand: "badge-sand",
  dark: "badge-dark",
};

export function Badge({
  children,
  variant = "neutral",
  className,
  dot,
}: {
  children: React.ReactNode;
  variant?: BadgeVariant;
  className?: string;
  dot?: boolean;
}) {
  return (
    <span className={cn("badge", VARIANTS[variant], className)}>
      {dot ? <span className="badge-dot" /> : null}
      {children}
    </span>
  );
}
