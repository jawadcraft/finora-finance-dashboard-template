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
  const heights = { xs: "fin-h-1", sm: "fin-h-1-5", md: "fin-h-2-5", lg: "fin-h-3-5" };
  const clamped = Math.max(0, Math.min(100, value));
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuenow={Math.round(clamped)}
      aria-valuemin={0}
      aria-valuemax={100}
      className={cn("fin-w-full fin-overflow-hidden fin-rounded-full fin-bg-ink-0-08", heights[thickness], trackClassName)}
    >
      <div
        className={cn(
          "fin-h-full fin-rounded-full fin-transition-all fin-duration-500 fin-ease-out",
          !color && "fin-bg-accent",
          heights[thickness],
          className,
        )}
        style={{ width: `${clamped}%`, backgroundColor: color }}
      />
    </div>
  );
}
