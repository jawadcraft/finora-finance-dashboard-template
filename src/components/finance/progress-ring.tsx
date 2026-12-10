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
      <span className="fin-relative fin-block" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="fin-neg-rotate-90">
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
            className="fin-transition-all fin-duration-700 fin-ease-out"
          />
        </svg>
        <span className="fin-absolute fin-inset-0 fin-flex fin-items-center fin-justify-center fin-text-11px fin-font-extrabold fin-text-ink">
          {label ?? `${Math.round(clamped)}%`}
        </span>
      </span>
    </span>
  );
}
