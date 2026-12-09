import { format, formatDistanceToNow, parseISO } from "date-fns";
import type { CurrencyCode, DateFormat } from "./types";

const LOCALES: Record<CurrencyCode, string> = {
  USD: "en-US",
  EUR: "de-DE",
  GBP: "en-GB",
  PKR: "en-PK",
  AED: "en-AE",
};

export function formatCurrency(
  value: number,
  currency: CurrencyCode = "USD",
  options: { compact?: boolean; signed?: boolean; decimals?: boolean } = {},
) {
  const { compact = false, signed = false, decimals = true } = options;
  const formatted = new Intl.NumberFormat(LOCALES[currency], {
    style: "currency",
    currency,
    notation: compact ? "compact" : "standard",
    maximumFractionDigits: compact ? 1 : decimals ? 2 : 0,
    minimumFractionDigits: compact ? 0 : decimals ? 2 : 0,
  }).format(Math.abs(value));
  if (value < 0) return `-${formatted}`;
  if (signed && value > 0) return `+${formatted}`;
  return formatted;
}

export function formatPercent(value: number, digits = 0) {
  if (!Number.isFinite(value)) return "0%";
  return `${value.toFixed(digits)}%`;
}

export function formatDateValue(value: string | Date, pattern: DateFormat = "MMM d, yyyy") {
  const date = typeof value === "string" ? parseISO(value) : value;
  if (Number.isNaN(date.getTime())) return "—";
  return format(date, pattern);
}

export function relativeTime(value: string | Date) {
  const date = typeof value === "string" ? parseISO(value) : value;
  if (Number.isNaN(date.getTime())) return "—";
  return formatDistanceToNow(date, { addSuffix: true });
}

export function initials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

