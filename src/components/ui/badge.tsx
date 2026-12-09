import { cn } from "@/lib/utils";

type BadgeVariant = "neutral" | "accent" | "positive" | "negative" | "warning" | "sand" | "dark";

const VARIANTS: Record<BadgeVariant, string> = {
  neutral: "bg-ink/[0.06] text-ink/70",
  accent: "bg-accent/25 text-accent-strong dark:text-accent",
  positive: "bg-positive/15 text-positive",
  negative: "bg-negative/15 text-negative",
  warning: "bg-sand/50 text-[#7A5E1E] dark:text-sand",
  sand: "bg-sand/40 text-[#6E5720] dark:text-sand",
  dark: "bg-ink text-bg",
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
        "inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-[9px] font-bold uppercase tracking-[0.09em]",
        VARIANTS[variant],
        className,
      )}
    >
      {dot ? <span className="h-1.5 w-1.5 rounded-full bg-current" /> : null}
      {children}
    </span>
  );
}
