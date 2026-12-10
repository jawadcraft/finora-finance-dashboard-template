import { cn } from "@/lib/utils";

export function Progress({
  value,
  className,
  trackClassName,
  color,
  thickness = "md",
  label = "Progress",
}: {
  value: number;
  className?: string;
  trackClassName?: string;
  color?: string;
  thickness?: "xs" | "sm" | "md" | "lg";
  label?: string;
}) {
  const heights = {
    xs: "progress-xs",
    sm: "progress-sm",
    md: "progress-md",
    lg: "progress-lg",
  };
  const clamped = Math.max(0, Math.min(100, value));
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuenow={Math.round(clamped)}
      aria-valuemin={0}
      aria-valuemax={100}
      className={cn("progress-track", heights[thickness], trackClassName)}
    >
      <div
        className={cn("progress-fill", !color && "progress-fill-accent", className)}
        style={{ width: `${clamped}%`, backgroundColor: color }}
      />
    </div>
  );
}
