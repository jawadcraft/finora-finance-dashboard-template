export function ProgressRing({
  value,
  size = 64,
  strokeWidth = 6,
  color = "#8FB94E",
  label,
  className,
}: {
  value: number;
  size?: number;
  strokeWidth?: number;
  color?: string;
  label?: React.ReactNode;
  className?: string;
}) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(100, value));
  const dash = (clamped / 100) * circumference;

  return (
    <span
      className={className}
      style={{ width: size, height: size }}
      role="img"
      aria-label={`${Math.round(clamped)}% complete`}
    >
      <span className="progress-ring" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="progress-ring-svg">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="rgb(var(--ink) / 0.08)"
            strokeWidth={strokeWidth}
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={`${dash} ${circumference}`}
            className="progress-ring-arc"
          />
        </svg>
        <span className="progress-ring-label">{label ?? `${Math.round(clamped)}%`}</span>
      </span>
    </span>
  );
}
