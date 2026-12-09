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
    <div className="min-w-32 rounded-2xl border border-ink/10 bg-surface px-3.5 py-2.5 shadow-pop">
      {!hideLabel && label !== undefined ? (
        <p className="mb-1.5 text-[10px] font-bold uppercase tracking-[0.12em] text-muted">
          {label}
        </p>
      ) : null}
      <div className="space-y-1">
        {payload.map((entry, index) => {
          const numeric = typeof entry.value === "number" ? entry.value : Number(entry.value ?? 0);
          const name = String(entry.name ?? entry.dataKey ?? "");
          return (
            <div key={`${name}-${index}`} className="flex items-center justify-between gap-4">
              <span className="flex items-center gap-1.5 text-[11px] font-medium capitalize text-muted">
                <span
                  className="h-1.5 w-1.5 rounded-full"
                  style={{ backgroundColor: entry.color ?? "var(--accent)" }}
                />
                {name}
              </span>
              <span className="money text-[11px] font-extrabold text-ink">
                {valueFormatter ? valueFormatter(numeric, name) : money(numeric)}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
