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
        "fin-inline-flex fin-max-w-full fin-items-center fin-gap-1 fin-overflow-x-auto fin-rounded-14px fin-border fin-border-ink-0-06 fin-bg-ink-0-035 fin-p-1 fin-no-scrollbar",
        fullWidth && "fin-flex fin-w-full",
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
              "fin-relative fin-inline-flex fin-shrink-0 fin-items-center fin-justify-center fin-gap-1-5 fin-rounded-10px fin-font-bold fin-transition-all fin-duration-200",
              size === "sm" ? "fin-h-8 fin-px-3 fin-text-11px" : "fin-h-9 fin-px-4 fin-text-xs",
              active
                ? "fin-bg-surface fin-text-ink fin-shadow-sm"
                : "fin-text-muted fin-hover-text-ink",
              fullWidth && "fin-flex-1",
            )}
          >
            {Icon ? <Icon className="fin-h-3-5 fin-w-3-5" /> : null}
            {item.label}
            {typeof item.count === "number" ? (
              <span
                className={cn(
                  "fin-rounded fin-px-1-5 fin-py-0-5 fin-text-9px fin-font-extrabold",
                  active ? "fin-bg-accent-40 fin-text-ink" : "fin-bg-ink-0-06",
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
