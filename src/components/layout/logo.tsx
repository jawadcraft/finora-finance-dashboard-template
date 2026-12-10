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
        "fin-relative fin-inline-flex fin-shrink-0 fin-items-center fin-justify-center fin-rounded-full fin-font-extrabold fin-tracking-tightest",
        tone === "light" ? "fin-bg-surface fin-text-ink" : "fin-bg-ink fin-text-surface",
        size === "md" ? "fin-h-9 fin-w-9 fin-text-19px" : "fin-h-7 fin-w-7 fin-text-15px",
        className,
      )}
      aria-hidden
    >
      f
      <span
        className={cn(
          "fin-absolute fin-rounded-full fin-bg-accent fin-ring-2",
          tone === "light" ? "fin-ring-surface" : "fin-ring-ink",
          size === "md" ? "fin-bottom-1 fin-right-1 fin-h-1-5 fin-w-1-5" : "fin-bottom-0-5 fin-right-0-5 fin-h-1 fin-w-1",
        )}
      />
    </span>
  );
}
