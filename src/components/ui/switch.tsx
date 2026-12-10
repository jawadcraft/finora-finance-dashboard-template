"use client";

import { cn } from "@/lib/utils";

export function Switch({
  checked,
  onCheckedChange,
  label,
  description,
  disabled,
  className,
  hideLabel,
}: {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  label?: string;
  description?: string;
  disabled?: boolean;
  className?: string;
  hideLabel?: boolean;
}) {
  const control = (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onCheckedChange(!checked)}
      className={cn(
        "fin-relative fin-h-6 fin-w-11 fin-shrink-0 fin-rounded-full fin-transition-colors fin-duration-200 fin-disabled-cursor-not-allowed fin-disabled-opacity-50",
        checked ? "fin-bg-accent-strong" : "fin-bg-ink-15",
      )}
    >
      <span
        className={cn(
          "fin-absolute fin-top-1 fin-h-4 fin-w-4 fin-rounded-full fin-bg-white fin-shadow-sm fin-transition-all fin-duration-200",
          checked ? "fin-left-6" : "fin-left-1",
        )}
      />
    </button>
  );

  if (!label || hideLabel) return <span className={className}>{control}</span>;

  return (
    <div className={cn("fin-flex fin-items-start fin-justify-between fin-gap-4", className)}>
      <div className="fin-min-w-0">
        <p className="fin-text-sm fin-font-bold fin-text-ink">{label}</p>
        {description ? <p className="fin-mt-0-5 fin-text-xs fin-leading-5 fin-text-muted">{description}</p> : null}
      </div>
      {control}
    </div>
  );
}
