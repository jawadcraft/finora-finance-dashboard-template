import { cn } from "@/lib/utils";
import { initials } from "@/lib/format";

const SIZES = {
  xs: "avatar-xs",
  sm: "avatar-sm",
  md: "avatar-md",
  lg: "avatar-lg",
  xl: "avatar-xl",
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
      className={cn("avatar", SIZES[size], ring && "avatar-ring", className)}
      style={{ backgroundColor: color }}
      role="img"
      aria-label={name}
      title={name}
    >
      {initials(name)}
    </span>
  );
}
