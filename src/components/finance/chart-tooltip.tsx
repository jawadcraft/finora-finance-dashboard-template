"use client";

import { useMoney } from "./money";

interface TooltipEntry {
  name?: string | number;
  value?: string | number;
  color?: string;
  dataKey?: string | number;
}

export function ChartTooltip({
  active,
  payload,
  label,
  hideLabel,
  valueFormatter,
}: {
  active?: boolean;
  payload?: TooltipEntry[];
  label?: string | number;
  hideLabel?: boolean;
  valueFormatter?: (value: number, name: string) => string;
}) {
  const money = useMoney();
  if (!active || !payload?.length) return null;

  return (
    <div className="fin-min-w-32 fin-rounded-2xl fin-border fin-border-ink-10 fin-bg-surface fin-px-3-5 fin-py-2-5 fin-shadow-pop">
      {!hideLabel && label !== undefined ? (
        <p className="fin-mb-1-5 fin-text-10px fin-font-bold fin-uppercase fin-tracking-0-12em fin-text-muted">
          {label}
        </p>
      ) : null}
      <div className="fin-space-y-1">
        {payload.map((entry, index) => {
          const numeric = typeof entry.value === "number" ? entry.value : Number(entry.value ?? 0);
          const name = String(entry.name ?? entry.dataKey ?? "");
          return (
            <div key={`${name}-${index}`} className="fin-flex fin-items-center fin-justify-between fin-gap-4">
              <span className="fin-flex fin-items-center fin-gap-1-5 fin-text-11px fin-font-medium fin-capitalize fin-text-muted">
                <span
                  className="fin-h-1-5 fin-w-1-5 fin-rounded-full"
                  style={{ backgroundColor: entry.color ?? "var(--accent)" }}
                />
                {name}
              </span>
              <span className="fin-money fin-text-11px fin-font-extrabold fin-text-ink">
                {valueFormatter ? valueFormatter(numeric, name) : money(numeric)}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
