"use client";

import { cn } from "@/lib/utils";

export interface TabItem {
  value: string;
  label: string;
  count?: number;
  icon?: React.ElementType;
}

export function Tabs({
  items,
  value,
  onValueChange,
  className,
  size = "md",
  fullWidth,
  label = "View options",
}: {
  items: TabItem[];
  value: string;
  onValueChange: (value: string) => void;
  className?: string;
  size?: "sm" | "md";
  fullWidth?: boolean;
  label?: string;
}) {
  return (
    <div
      role="group"
      aria-label={label}
      className={cn(
        "inline-flex max-w-full items-center gap-1 overflow-x-auto rounded-[14px] border border-ink/[0.06] bg-ink/[0.035] p-1 no-scrollbar",
        fullWidth && "flex w-full",
        className,
      )}
    >
      {items.map((item) => {
        const active = item.value === value;
        const Icon = item.icon;
        return (
          <button
            key={item.value}
            type="button"
            aria-pressed={active}
            onClick={() => onValueChange(item.value)}
            className={cn(
              "relative inline-flex shrink-0 items-center justify-center gap-1.5 rounded-[10px] font-bold transition-all duration-200",
              size === "sm" ? "h-8 px-3 text-[11px]" : "h-9 px-4 text-xs",
              active
                ? "bg-surface text-ink shadow-sm"
                : "text-muted hover:text-ink",
              fullWidth && "flex-1",
            )}
          >
            {Icon ? <Icon className="h-3.5 w-3.5" /> : null}
            {item.label}
            {typeof item.count === "number" ? (
              <span
                className={cn(
                  "rounded px-1.5 py-0.5 text-[9px] font-extrabold",
                  active ? "bg-accent/40 text-ink" : "bg-ink/[0.06]",
                )}
              >
                {item.count}
              </span>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}
