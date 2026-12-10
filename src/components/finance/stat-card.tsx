import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { Sparkline } from "./sparkline";

export function StatCard({
  label,
  value,
  hint,
  change,
  icon: Icon,
  spark,
  sparkColor,
  className,
  accent,
}: {
  label: string;
  value: React.ReactNode;
  hint?: React.ReactNode;
  change?: number;
  icon?: React.ElementType;
  spark?: number[];
  sparkColor?: string;
  className?: string;
  accent?: string;
}) {
  const positive = (change ?? 0) >= 0;
  return (
    <Card className={cn("fin-flex fin-flex-col fin-justify-between fin-gap-4 fin-p-5", className)}>
      <div className="fin-flex fin-items-start fin-justify-between fin-gap-3">
        <p className="fin-text-11px fin-font-semibold fin-text-muted">{label}</p>
        {Icon ? (
          <span
            className="fin-flex fin-h-8 fin-w-8 fin-shrink-0 fin-items-center fin-justify-center fin-rounded-full"
            style={{ backgroundColor: accent ?? "rgb(var(--accent) / 0.22)" }}
          >
            <Icon className="fin-h-3-5 fin-w-3-5 fin-text-ink-70" />
          </span>
        ) : null}
      </div>
      <div>
        <div className="fin-text-24px fin-font-extrabold fin-leading-none fin-tracking-tightest fin-text-ink">
          {value}
        </div>
        <div className="fin-mt-2-5 fin-flex fin-items-end fin-justify-between fin-gap-2">
          <div className="fin-min-w-0">
            {typeof change === "number" ? (
              <span
                className={cn(
                  "fin-inline-flex fin-items-center fin-gap-1 fin-text-10px fin-font-bold",
                  positive ? "fin-text-positive" : "fin-text-negative",
                )}
              >
                <span aria-hidden>
                  {positive ? "▲" : "▼"} {Math.abs(change).toFixed(1)}%
                </span>
                <span className="fin-sr-only">
                  {positive ? "Increase" : "Decrease"} versus last month
                </span>
                <span aria-hidden className="fin-font-medium fin-text-muted">vs last month</span>
              </span>
            ) : hint ? (
              <div className="fin-text-10px fin-font-medium fin-leading-4 fin-text-muted">{hint}</div>
            ) : null}
          </div>
          {spark && spark.length > 1 ? (
            <Sparkline data={spark} width={76} height={28} color={sparkColor ?? "var(--accent-strong)"} />
          ) : null}
        </div>
      </div>
    </Card>
  );
}
