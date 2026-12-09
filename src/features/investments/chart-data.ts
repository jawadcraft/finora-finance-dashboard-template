import { format, subMonths } from "date-fns";
import { mulberry32 } from "@/lib/utils";

export interface SeriesPoint {
  label: string;
  value: number;
}

export function buildSeries({
  start,
  end,
  months = 6,
  seed = 7,
  wobble = 0.04,
}: {
  start: number;
  end: number;
  months?: number;
  seed?: number;
  wobble?: number;
}): SeriesPoint[] {
  const random = mulberry32(seed);
  return Array.from({ length: months }, (_, index) => {
    const t = months === 1 ? 1 : index / (months - 1);
    const wave = Math.sin(t * Math.PI * 2.1 + random()) * wobble;
    const value = start + (end - start) * t + end * wave * 0.4;
    return {
      label: format(subMonths(new Date(), months - 1 - index), "MMM"),
      value: Math.max(0, value),
    };
  });
}
