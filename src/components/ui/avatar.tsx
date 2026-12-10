import { cn } from "@/lib/utils";
import { initials } from "@/lib/format";

const SIZES = {
  xs: "fin-h-7 fin-w-7 fin-text-10px",
  sm: "fin-h-9 fin-w-9 fin-text-xs",
  md: "fin-h-10 fin-w-10 fin-text-sm",
  lg: "fin-h-14 fin-w-14 fin-text-lg",
  xl: "fin-h-20 fin-w-20 fin-text-2xl",
};

export function Avatar({
  name,
  color = "#8FB94E",
  size = "md",
  className,
  ring,
}: {
  name: string;
  color?: string;
  size?: keyof typeof SIZES;
  className?: string;
  ring?: boolean;
}) {
  return (
    <span
      className={cn(
        "fin-inline-flex fin-shrink-0 fin-items-center fin-justify-center fin-rounded-full fin-font-extrabold fin-text-14201a",
        SIZES[size],
        ring && "fin-ring-2 fin-ring-surface",
        className,
      )}
      style={{ backgroundColor: color }}
      role="img"
      aria-label={name}
      title={name}
    >
      {initials(name)}
    </span>
  );
}
