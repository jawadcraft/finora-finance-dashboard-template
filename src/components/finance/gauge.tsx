"use client";

import { useId } from "react";
import { cn } from "@/lib/utils";

export function Gauge({
  value,
  label,
  size = 188,
  className,
  caption,
}: {
  value: number;
  label?: string;
  size?: number;
  className?: string;
  caption?: string;
}) {
  const id = useId().replace(/:/g, "");
  const clamped = Math.max(0, Math.min(100, value));
  const radius = 64;
  const circumference = Math.PI * radius;
  const dash = (clamped / 100) * circumference;

  return (
    <div className={cn("gauge", className)} style={{ width: size }}>
      <svg viewBox="0 0 180 104" className="gauge-svg" aria-hidden>
        <defs>
          <linearGradient id={`gauge-${id}`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#2F6047" />
            <stop offset="52%" stopColor="#8FB94E" />
            <stop offset="100%" stopColor="#F0B67F" />
          </linearGradient>
        </defs>
        <path
          d="M 26 92 A 64 64 0 0 1 154 92"
          fill="none"
          stroke="rgb(var(--ink) / 0.08)"
          strokeWidth="13"
          strokeLinecap="round"
        />
        <path
          d="M 26 92 A 64 64 0 0 1 154 92"
          fill="none"
          stroke={`url(#gauge-${id})`}
          strokeWidth="13"
          strokeLinecap="round"
          strokeDasharray={`${dash} ${circumference}`}
          className="gauge-arc"
        />
      </svg>
      <div className="gauge-readout">
        <span className="gauge-value">{Math.round(clamped)}%</span>
        {label ? <span className="gauge-label">{label}</span> : null}
      </div>
      {caption ? <p className="gauge-caption">{caption}</p> : null}
    </div>
  );
}
