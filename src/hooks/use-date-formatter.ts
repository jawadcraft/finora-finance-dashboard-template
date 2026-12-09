"use client";

import { useCallback } from "react";
import { useFinanceStore } from "@/store/finance-store";
import { formatDateValue } from "@/lib/format";
import type { DateFormat } from "@/lib/types";

export function useDateFormatter() {
  const pattern = useFinanceStore((state) => state.preferences.dateFormat);
  return useCallback(
    (value: string | Date, override?: DateFormat) => formatDateValue(value, override ?? pattern),
    [pattern],
  );
}
