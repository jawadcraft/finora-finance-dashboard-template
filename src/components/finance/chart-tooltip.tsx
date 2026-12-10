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
    <div className="chart-tooltip">
      {!hideLabel && label !== undefined ? (
        <p className="chart-tooltip-label">{label}</p>
      ) : null}
      <div className="chart-tooltip-list">
        {payload.map((entry, index) => {
          const numeric = typeof entry.value === "number" ? entry.value : Number(entry.value ?? 0);
          const name = String(entry.name ?? entry.dataKey ?? "");
          return (
            <div key={`${name}-${index}`} className="chart-tooltip-row">
              <span className="chart-tooltip-name">
                <span
                  className="chart-tooltip-swatch"
                  style={{ backgroundColor: entry.color ?? "var(--accent)" }}
                />
                {name}
              </span>
              <span className="chart-tooltip-value">
                {valueFormatter ? valueFormatter(numeric, name) : money(numeric)}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
