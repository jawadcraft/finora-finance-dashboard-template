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
      className="switch"
    >
      <span className="switch-thumb" />
    </button>
  );

  if (!label || hideLabel) return <span className={className}>{control}</span>;

  return (
    <div className={cn("switch-row", className)}>
      <div className="switch-copy">
        <p className="switch-label">{label}</p>
        {description ? <p className="switch-description">{description}</p> : null}
      </div>
      {control}
    </div>
  );
}
