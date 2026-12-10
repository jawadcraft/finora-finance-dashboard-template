import { cn } from "@/lib/utils";

type BadgeVariant = "neutral" | "accent" | "positive" | "negative" | "warning" | "sand" | "dark";

const VARIANTS: Record<BadgeVariant, string> = {
  neutral: "fin-bg-ink-0-06 fin-text-ink-70",
  accent: "fin-bg-accent-25 fin-text-accent-strong fin-dark-text-accent",
  positive: "fin-bg-positive-15 fin-text-positive",
  negative: "fin-bg-negative-15 fin-text-negative",
  warning: "fin-bg-sand-50 fin-text-7a5e1e fin-dark-text-sand",
  sand: "fin-bg-sand-40 fin-text-6e5720 fin-dark-text-sand",
  dark: "fin-bg-ink fin-text-bg",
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
    <span
      className={cn(
        "fin-inline-flex fin-items-center fin-gap-1-5 fin-rounded-md fin-px-2 fin-py-1 fin-text-9px fin-font-bold fin-uppercase fin-tracking-0-09em",
        VARIANTS[variant],
        className,
      )}
    >
      {dot ? <span className="fin-h-1-5 fin-w-1-5 fin-rounded-full fin-bg-current" /> : null}
      {children}
    </span>
  );
}
