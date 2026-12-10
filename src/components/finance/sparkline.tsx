import { cn } from "@/lib/utils";

export function Sparkline({
  data,
  width = 104,
  height = 36,
  color = "var(--accent-strong)",
  className,
  fill = true,
}: {
  data: number[];
  width?: number;
  height?: number;
  color?: string;
  className?: string;
  fill?: boolean;
}) {
  if (data.length < 2) return null;
  const min = Math.min(...data);
  const max = Math.max(...data);
  const span = max - min || 1;
  const stepX = width / (data.length - 1);
  const padding = 2;
  const points = data.map((value, index) => {
    const x = index * stepX;
    const y = height - padding - ((value - min) / span) * (height - padding * 2);
    return [x, y] as const;
  });
  const line = points
    .map(([x, y], index) => `${index === 0 ? "M" : "L"}${x.toFixed(2)},${y.toFixed(2)}`)
    .join(" ");
  const area = `${line} L${width},${height} L0,${height} Z`;

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      width={width}
      height={height}
      className={cn("fin-overflow-visible", className)}
      aria-hidden
    >
      {fill ? <path d={area} fill={color} opacity={0.12} /> : null}
      <path
        d={line}
        fill="none"
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
