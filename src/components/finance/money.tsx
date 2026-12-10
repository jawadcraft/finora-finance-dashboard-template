"use client";

import { useCallback } from "react";
import { useFinanceStore } from "@/store/finance-store";
import { formatCurrency } from "@/lib/format";
import { cn } from "@/lib/utils";

export function useMoney() {
  const currency = useFinanceStore((state) => state.preferences.currency);
  return useCallback(
    (
      value: number,
      options: { compact?: boolean; signed?: boolean; decimals?: boolean } = {},
    ) => formatCurrency(value, currency, options),
    [currency],
  );
}

export function Money({
  value,
  className,
  compact,
  signed,
  colored,
  decimals,
}: {
  value: number;
  className?: string;
  compact?: boolean;
  signed?: boolean;
  colored?: boolean;
  decimals?: boolean;
}) {
  const format = useMoney();
  return (
    <span
      className={cn(
        "fin-money",
        colored && (value > 0 ? "fin-text-positive" : value < 0 ? "fin-text-negative" : "fin-text-muted"),
        className,
      )}
    >
      {format(value, { compact, signed, decimals })}
    </span>
  );
}

export function Balance({ value, className }: { value: number; className?: string }) {
  const hidden = useFinanceStore((state) => state.preferences.hideBalances);
  if (hidden) {
    return (
      <span className={cn("fin-money fin-tracking-widest", className)} aria-label="Balance hidden">
        ••••••
      </span>
    );
  }
  return <Money value={value} className={className} />;
}
