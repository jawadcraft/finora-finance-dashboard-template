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
    <Card className={cn("stat-card", className)}>
      <div className="stat-card-head">
        <p className="stat-card-label">{label}</p>
        {Icon ? (
          <span
            className="stat-card-icon"
            style={{ backgroundColor: accent ?? "rgb(var(--accent) / 0.22)" }}
          >
            <Icon />
          </span>
        ) : null}
      </div>
      <div>
        <div className="stat-card-value">{value}</div>
        <div className="stat-card-meta">
          <div className="stat-card-meta-copy">
            {typeof change === "number" ? (
              <span
                className={cn(
                  "stat-card-change",
                  positive ? "stat-card-change-up" : "stat-card-change-down",
                )}
              >
                <span aria-hidden>
                  {positive ? "▲" : "▼"} {Math.abs(change).toFixed(1)}%
                </span>
                <span className="sr-only">
                  {positive ? "Increase" : "Decrease"} versus last month
                </span>
                <span aria-hidden className="stat-card-change-note">vs last month</span>
              </span>
            ) : hint ? (
              <div className="stat-card-hint">{hint}</div>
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
