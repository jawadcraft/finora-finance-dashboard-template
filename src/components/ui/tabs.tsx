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
      className={cn("tabs", fullWidth && "tabs-full", className)}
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
              "tab",
              size === "sm" ? "tab-sm" : "tab-md",
              active && "is-active",
              fullWidth && "tab-fill",
            )}
          >
            {Icon ? <Icon className="tab-icon" /> : null}
            {item.label}
            {typeof item.count === "number" ? (
              <span className="tab-count">{item.count}</span>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}
