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
  const heights = { xs: "h-1", sm: "h-1.5", md: "h-2.5", lg: "h-3.5" };
  const clamped = Math.max(0, Math.min(100, value));
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuenow={Math.round(clamped)}
      aria-valuemin={0}
      aria-valuemax={100}
      className={cn("w-full overflow-hidden rounded-full bg-ink/[0.08]", heights[thickness], trackClassName)}
    >
      <div
        className={cn(
          "h-full rounded-full transition-all duration-500 ease-out",
          !color && "bg-accent",
          heights[thickness],
          className,
        )}
        style={{ width: `${clamped}%`, backgroundColor: color }}
      />
    </div>
  );
}
