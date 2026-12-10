import { cn } from "@/lib/utils";

export function Logo({
  className,
  tone = "light",
  size = "md",
}: {
  className?: string;
  tone?: "light" | "dark";
  size?: "sm" | "md";
}) {
  return (
    <span
      className={cn(
        "logo",
        tone === "light" ? "logo-light" : "logo-dark",
        size === "md" ? "logo-md" : "logo-sm",
        className,
      )}
      aria-hidden
    >
      f
      <span className="logo-dot" />
    </span>
  );
}
