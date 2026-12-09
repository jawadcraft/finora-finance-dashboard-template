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
    <Card className={cn("flex flex-col justify-between gap-4 p-5", className)}>
      <div className="flex items-start justify-between gap-3">
        <p className="text-[11px] font-semibold text-muted">{label}</p>
        {Icon ? (
          <span
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full"
            style={{ backgroundColor: accent ?? "rgb(var(--accent) / 0.22)" }}
          >
            <Icon className="h-3.5 w-3.5 text-ink/70" />
          </span>
        ) : null}
      </div>
      <div>
        <div className="text-[24px] font-extrabold leading-none tracking-tightest text-ink">
          {value}
        </div>
        <div className="mt-2.5 flex items-end justify-between gap-2">
          <div className="min-w-0">
            {typeof change === "number" ? (
              <span
                className={cn(
                  "inline-flex items-center gap-1 text-[10px] font-bold",
                  positive ? "text-positive" : "text-negative",
                )}
              >
                <span aria-hidden>
                  {positive ? "▲" : "▼"} {Math.abs(change).toFixed(1)}%
                </span>
                <span className="sr-only">
                  {positive ? "Increase" : "Decrease"} versus last month
                </span>
                <span aria-hidden className="font-medium text-muted">vs last month</span>
              </span>
            ) : hint ? (
              <div className="text-[10px] font-medium leading-4 text-muted">{hint}</div>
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
