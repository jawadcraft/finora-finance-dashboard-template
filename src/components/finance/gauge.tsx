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
    <div className={cn("relative mx-auto", className)} style={{ width: size }}>
      <svg viewBox="0 0 180 104" className="w-full" aria-hidden>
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
          className="transition-all duration-700 ease-out"
        />
      </svg>
      <div className="pointer-events-none absolute inset-x-0 bottom-0 flex flex-col items-center">
        <span className="text-[26px] font-extrabold leading-none tracking-tightest text-ink">
          {Math.round(clamped)}%
        </span>
        {label ? <span className="mt-1 text-[10px] font-semibold text-muted">{label}</span> : null}
      </div>
      {caption ? (
        <p className="mt-2 text-center text-[10px] font-medium text-muted">{caption}</p>
      ) : null}
    </div>
  );
}
