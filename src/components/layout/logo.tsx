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
        "relative inline-flex shrink-0 items-center justify-center rounded-full font-extrabold tracking-tightest",
        tone === "light" ? "bg-surface text-ink" : "bg-ink text-surface",
        size === "md" ? "h-9 w-9 text-[19px]" : "h-7 w-7 text-[15px]",
        className,
      )}
      aria-hidden
    >
      f
      <span
        className={cn(
          "absolute rounded-full bg-accent ring-2",
          tone === "light" ? "ring-surface" : "ring-ink",
          size === "md" ? "bottom-1 right-1 h-1.5 w-1.5" : "bottom-0.5 right-0.5 h-1 w-1",
        )}
      />
    </span>
  );
}
